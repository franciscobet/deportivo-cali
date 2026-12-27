using System;
using UnityEngine;

namespace VerdeYPlomo
{
    /// <summary>
    /// Director cinematográfico 3D estilo Mafia III (2.39:1) en tiempo real para Unity.
    /// Ejecuta la coreografía de cámara, FOV, cámara en mano 35mm y ráfagas atmosféricas
    /// para las 21 decisiones y los 7 finales.
    /// </summary>
    public class CutsceneDirector : MonoBehaviour
    {
        public Camera TargetCamera;
        public AtmosphereController Atmosphere;
        public ProtagonistRig Protagonist;

        private bool _active;
        private float _t;
        private float _dur = 4f;
        private CutsceneData _data;
        private Action _onDone;

        public bool IsActive => _active;
        public float Progress => _active ? Mathf.Clamp01(_t) : 0f;
        public CutsceneData CurrentData => _data;
        public bool IsGloryTone => _active && _data != null && _data.tone == "glory";

        public void Play(CutsceneData cine, Action onDone)
        {
            if (_active) Finish(invokeCallback: false);
            if (cine == null)
            {
                onDone?.Invoke();
                return;
            }

            _data = cine;
            _dur = Mathf.Max(1.8f, cine.dur);
            _t = 0f;
            _onDone = onDone;
            _active = true;

            if (Protagonist != null) Protagonist.SetVisible(true);
            if (Atmosphere != null) Atmosphere.PlayCutsceneCue(cine.tone);

            if (TargetCamera != null)
            {
                TargetCamera.transform.position = cine.camFrom.ToVector3();
                TargetCamera.fieldOfView = cine.fovFrom > 10f ? cine.fovFrom : 52f;
                TargetCamera.transform.LookAt(cine.targetFrom.ToVector3());
            }
        }

        public void Skip(bool invokeCallback = true)
        {
            if (_active) Finish(invokeCallback);
        }

        private void Finish(bool invokeCallback)
        {
            _active = false;
            if (Atmosphere != null) Atmosphere.RestoreBaseline();
            var cb = _onDone;
            _onDone = null;
            _data = null;
            if (invokeCallback) cb?.Invoke();
        }

        public void TickCutscene(float dt, float elapsed)
        {
            if (!_active || _data == null || TargetCamera == null) return;

            _t += dt / _dur;
            float k = Mathf.Clamp01(_t);
            float ease = k < 0.5f ? 4f * k * k * k : 1f - Mathf.Pow(-2f * k + 2f, 3f) * 0.5f;
            float env = Mathf.Sin(k * Mathf.PI);

            Vector3 pos = Vector3.Lerp(_data.camFrom.ToVector3(), _data.camTo.ToVector3(), ease);
            // Cámara en mano sutil 35mm
            pos.x += Mathf.Sin(elapsed * 1.9f) * 0.09f * env;
            pos.y += Mathf.Cos(elapsed * 2.3f) * 0.06f * env;
            Vector3 target = Vector3.Lerp(_data.targetFrom.ToVector3(), _data.targetTo.ToVector3(), ease);

            TargetCamera.transform.position = pos;
            TargetCamera.transform.LookAt(target);
            TargetCamera.fieldOfView = Mathf.Lerp(
                _data.fovFrom > 10f ? _data.fovFrom : 52f,
                _data.fovTo > 10f ? _data.fovTo : 40f,
                ease
            );

            if (Atmosphere != null) Atmosphere.ApplyCutsceneBurst(_data.tone, env, elapsed);
            if (Protagonist != null) Protagonist.Animate(dt, elapsed, 0f, false);

            if (k >= 1f) Finish(invokeCallback: true);
        }
    }
}
