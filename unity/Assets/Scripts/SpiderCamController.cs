using System.Collections.Generic;
using UnityEngine;

namespace VerdeYPlomo
{
    public enum CameraViewMode { ThirdPerson, FirstPerson, Orbit }

    /// <summary>
    /// Cámara dinámica de seguimiento elástico estilo Spider-Man (3ra Persona),
    /// más modos 1ra Persona y Cancha/Aérea con transición suave.
    /// </summary>
    public class SpiderCamController : MonoBehaviour
    {
        public Camera TargetCamera;
        public ProtagonistRig Protagonist;

        private PlaceData _place;
        private readonly List<PresetEntry> _presets = new List<PresetEntry>();
        private int _presetIndex;
        private CameraViewMode _mode = CameraViewMode.Orbit;
        private string _label = "Aérea";
        private bool _autoOrbit = true;

        private Vector3 _charPos;
        private Vector3 _vel;
        private float _yaw;
        private float _pitch;
        private float _targetYaw;
        private float _targetPitch;
        private float _charYaw;

        private float _tpDist = 5.2f;
        private float _tpTargetDist = 5.2f;
        private Vector3 _tpCamPos;
        private Vector3 _tpLookPos;
        private bool _tpInit;

        private Vector3 _orbitPos;
        private Vector3 _orbitTarget;
        private bool _dragging;
        private Vector3 _lastMouse;
        private float _bobAmp;

        private struct PresetEntry
        {
            public string Label;
            public CameraViewMode Mode;
            public Vector3 Pos;
            public Vector3 Target;
        }

        public CameraViewMode Mode => _mode;
        public string CameraLabel => _label;
        public bool AutoOrbit => _autoOrbit;
        public bool IsPlayerMode => _mode == CameraViewMode.ThirdPerson || _mode == CameraViewMode.FirstPerson;

        public bool ToggleAutoOrbit()
        {
            _autoOrbit = !_autoOrbit;
            return _autoOrbit;
        }

        public void SetupPlace(PlaceData place, CameraViewMode desiredMode, bool showCharacter)
        {
            _place = place;
            _presets.Clear();
            _presets.Add(new PresetEntry { Label = "3ra Persona", Mode = CameraViewMode.ThirdPerson });
            _presets.Add(new PresetEntry { Label = "1ra Persona", Mode = CameraViewMode.FirstPerson });
            if (place.cams != null && place.cams.Length > 0)
            {
                for (int i = 0; i < place.cams.Length; i++)
                {
                    _presets.Add(new PresetEntry
                    {
                        Label = place.cams[i].label,
                        Mode = CameraViewMode.Orbit,
                        Pos = place.cams[i].pos.ToVector3(),
                        Target = place.cams[i].target.ToVector3(),
                    });
                }
            }
            else
            {
                _presets.Add(new PresetEntry
                {
                    Label = "Aérea",
                    Mode = CameraViewMode.Orbit,
                    Pos = place.aerialPos.ToVector3(),
                    Target = place.aerialTarget.ToVector3(),
                });
            }

            // Posicionar al protagonista en el spawn seguro del escenario
            _charPos = place.spawnPos.ToVector3();
            _charPos.y = place.groundY;
            _vel = Vector3.zero;

            Vector3 lookDir = (place.spawnLookAt.ToVector3() - (_charPos + Vector3.up * 1.75f)).normalized;
            _yaw = _targetYaw = Mathf.Atan2(lookDir.x, lookDir.z) * Mathf.Rad2Deg;
            _pitch = _targetPitch = Mathf.Clamp(Mathf.Asin(Mathf.Clamp(lookDir.y, -0.8f, 0.8f)) * Mathf.Rad2Deg, -22f, 28f);
            _charYaw = _yaw;

            if (Protagonist != null)
            {
                Protagonist.transform.position = _charPos;
                Protagonist.transform.rotation = Quaternion.Euler(0f, _charYaw, 0f);
            }

            int idx = _presets.FindIndex(p => p.Mode == desiredMode);
            _presetIndex = idx >= 0 ? idx : 0;
            ApplyPreset(_presets[_presetIndex], showCharacter, snap: true);
        }

        public string CycleCamera(bool showCharacter)
        {
            if (_presets.Count == 0) return _label;
            _presetIndex = (_presetIndex + 1) % _presets.Count;
            ApplyPreset(_presets[_presetIndex], showCharacter, snap: false);
            return _label;
        }

        private void ApplyPreset(PresetEntry preset, bool showCharacter, bool snap)
        {
            _mode = preset.Mode;
            _label = preset.Label;
            _dragging = false;

            if (Protagonist != null)
            {
                Protagonist.SetVisible(showCharacter && _mode != CameraViewMode.FirstPerson);
            }

            if (_mode == CameraViewMode.ThirdPerson)
            {
                _tpTargetDist = 5.2f;
                ComputeThirdPersonFrame(_charPos, _yaw, _pitch, _tpDist, out Vector3 cam, out Vector3 look);
                if (snap || !_tpInit)
                {
                    _tpCamPos = cam;
                    _tpLookPos = look;
                    _tpInit = true;
                    if (TargetCamera != null)
                    {
                        TargetCamera.transform.position = cam;
                        TargetCamera.transform.LookAt(look);
                    }
                }
            }
            else if (_mode == CameraViewMode.Orbit)
            {
                _orbitPos = preset.Pos;
                _orbitTarget = preset.Target;
                if (snap && TargetCamera != null)
                {
                    TargetCamera.transform.position = _orbitPos;
                    TargetCamera.transform.LookAt(_orbitTarget);
                }
            }
        }

        private void ComputeThirdPersonFrame(Vector3 charPos, float yawDeg, float pitchDeg, float dist, out Vector3 camPos, out Vector3 lookPos)
        {
            Quaternion q = Quaternion.Euler(-pitchDeg, yawDeg, 0f);
            Vector3 fwd = q * Vector3.forward;
            Vector3 right = Quaternion.Euler(0f, yawDeg, 0f) * Vector3.right;

            // Desplazamiento lateral hacia la izquierda para que el personaje quede libre del panel narrativo izquierdo
            Vector3 pivot = charPos + Vector3.up * 1.56f - right * 0.78f;
            camPos = pivot - fwd * dist + Vector3.up * 0.32f;
            camPos.y = Mathf.Max(charPos.y + 0.58f, camPos.y);
            lookPos = pivot + fwd * 12f;
        }

        public void TickCamera(float dt, float elapsed, bool inputBlocked, bool pointerOverUI)
        {
            if (TargetCamera == null || _place == null) return;

            bool shift = !inputBlocked && (Input.GetKey(KeyCode.LeftShift) || Input.GetKey(KeyCode.RightShift));
            float horizSpeedNow = new Vector2(_vel.x, _vel.z).magnitude;
            bool sprintingNow = shift && horizSpeedNow > 2.0f;

            // FOV dinámico estilo Spider-Man (54° normal -> 63° al correr)
            float desiredFov = _mode == CameraViewMode.ThirdPerson
                ? (sprintingNow ? 63f : 54f)
                : (_mode == CameraViewMode.FirstPerson ? 56f : 44f);
            TargetCamera.fieldOfView = Mathf.Lerp(TargetCamera.fieldOfView, desiredFov, Mathf.Clamp01(dt * 6f));

            // Arrastre 360° con botón izquierdo o derecho del mouse (sin bloquear el puntero sobre botones)
            if (!inputBlocked)
            {
                if ((Input.GetMouseButtonDown(0) || Input.GetMouseButtonDown(1)) && !pointerOverUI)
                {
                    _dragging = true;
                    _lastMouse = Input.mousePosition;
                }
                if (!Input.GetMouseButton(0) && !Input.GetMouseButton(1)) _dragging = false;

                if (_dragging)
                {
                    Vector3 delta = Input.mousePosition - _lastMouse;
                    _lastMouse = Input.mousePosition;
                    if (IsPlayerMode)
                    {
                        _targetYaw += delta.x * 0.28f;
                        float minP = _mode == CameraViewMode.ThirdPerson ? -26f : -42f;
                        float maxP = _mode == CameraViewMode.ThirdPerson ? 36f : 48f;
                        _targetPitch = Mathf.Clamp(_targetPitch + delta.y * 0.22f, minP, maxP);
                    }
                    else
                    {
                        Vector3 off = _orbitPos - _orbitTarget;
                        off = Quaternion.AngleAxis(delta.x * 0.30f, Vector3.up) * off;
                        _orbitPos = _orbitTarget + off;
                    }
                }

                float wheel = Input.GetAxis("Mouse ScrollWheel");
                if (Mathf.Abs(wheel) > 0.001f && !pointerOverUI)
                {
                    if (_mode == CameraViewMode.ThirdPerson)
                    {
                        _tpTargetDist = Mathf.Clamp(_tpTargetDist - wheel * 3.5f, 3.0f, 9.0f);
                    }
                    else if (_mode == CameraViewMode.Orbit)
                    {
                        Vector3 off = _orbitPos - _orbitTarget;
                        float newLen = Mathf.Clamp(off.magnitude - wheel * 16f, 16f, 150f);
                        _orbitPos = _orbitTarget + off.normalized * newLen;
                    }
                }
            }
            else
            {
                _dragging = false;
            }

            if (IsPlayerMode)
            {
                if (!inputBlocked)
                {
                    if (Input.GetKey(KeyCode.Q)) _targetYaw -= dt * 95f;
                    if (Input.GetKey(KeyCode.E)) _targetYaw += dt * 95f;
                }

                float lookAlpha = Mathf.Clamp01(dt * 14f);
                _yaw = Mathf.LerpAngle(_yaw, _targetYaw, lookAlpha);
                _pitch = Mathf.Lerp(_pitch, _targetPitch, lookAlpha);

                float moveF = 0f;
                float moveR = 0f;
                if (!inputBlocked)
                {
                    if (Input.GetKey(KeyCode.W) || Input.GetKey(KeyCode.UpArrow)) moveF += 1f;
                    if (Input.GetKey(KeyCode.S) || Input.GetKey(KeyCode.DownArrow)) moveF -= 1f;
                    if (Input.GetKey(KeyCode.D) || Input.GetKey(KeyCode.RightArrow)) moveR += 1f;
                    if (Input.GetKey(KeyCode.A) || Input.GetKey(KeyCode.LeftArrow)) moveR -= 1f;
                }

                Vector3 desiredVel = Vector3.zero;
                Vector2 inputDir = new Vector2(moveR, moveF);
                if (inputDir.sqrMagnitude > 0.01f)
                {
                    inputDir.Normalize();
                    Vector3 fwd = Quaternion.Euler(0f, _yaw, 0f) * Vector3.forward;
                    Vector3 right = Quaternion.Euler(0f, _yaw, 0f) * Vector3.right;
                    float spd = shift ? 11.4f : 6.4f;
                    desiredVel = (fwd * inputDir.y + right * inputDir.x) * spd;
                }

                _vel = Vector3.Lerp(_vel, desiredVel, Mathf.Clamp01(dt * 10f));
                _charPos.x = Mathf.Clamp(_charPos.x + _vel.x * dt, _place.minX, _place.maxX);
                _charPos.z = Mathf.Clamp(_charPos.z + _vel.z * dt, _place.minZ, _place.maxZ);
                _charPos.y = _place.groundY;

                float speed = new Vector2(_vel.x, _vel.z).magnitude;
                bool sprinting = shift && speed > 2.0f;
                if (speed > 0.35f)
                {
                    float moveYaw = Mathf.Atan2(_vel.x, _vel.z) * Mathf.Rad2Deg;
                    _charYaw = Mathf.LerpAngle(_charYaw, moveYaw, Mathf.Clamp01(dt * 11f));
                }
                else if (_mode == CameraViewMode.FirstPerson)
                {
                    _charYaw = _yaw;
                }

                if (Protagonist != null)
                {
                    Protagonist.transform.position = _charPos;
                    Protagonist.transform.rotation = Quaternion.Euler(0f, _charYaw, 0f);
                    Protagonist.Animate(dt, elapsed, speed, sprinting);
                }

                if (_mode == CameraViewMode.ThirdPerson)
                {
                    float pull = sprinting ? 0.85f : 0f;
                    _tpDist = Mathf.Lerp(_tpDist, _tpTargetDist + pull, Mathf.Clamp01(dt * 6.5f));
                    ComputeThirdPersonFrame(_charPos, _yaw, _pitch, _tpDist, out Vector3 dCam, out Vector3 dLook);
                    _tpCamPos = Vector3.Lerp(_tpCamPos, dCam, Mathf.Clamp01(dt * 9.5f));
                    _tpLookPos = Vector3.Lerp(_tpLookPos, dLook, Mathf.Clamp01(dt * 13.5f));
                    TargetCamera.transform.position = _tpCamPos;
                    TargetCamera.transform.LookAt(_tpLookPos);
                }
                else
                {
                    _bobAmp = Mathf.Lerp(_bobAmp, speed > 0.35f ? 0.068f : 0f, Mathf.Clamp01(dt * 8f));
                    float phase = Protagonist != null ? Protagonist.StridePhase : elapsed * 8f;
                    float bob = Mathf.Sin(phase) * _bobAmp + Mathf.Sin(elapsed * 1.45f) * 0.022f;
                    TargetCamera.transform.position = _charPos + Vector3.up * (1.75f + bob);
                    TargetCamera.transform.rotation = Quaternion.Euler(-_pitch, _yaw, 0f);
                }
            }
            else
            {
                if (Protagonist != null) Protagonist.Animate(dt, elapsed, 0f, false);
                if (_autoOrbit && !_dragging)
                {
                    Vector3 off = _orbitPos - _orbitTarget;
                    off = Quaternion.AngleAxis(dt * 4.8f, Vector3.up) * off;
                    _orbitPos = _orbitTarget + off;
                }
                TargetCamera.transform.position = Vector3.Lerp(TargetCamera.transform.position, _orbitPos, Mathf.Clamp01(dt * 5.5f));
                TargetCamera.transform.LookAt(_orbitTarget);
            }
        }
    }
}
