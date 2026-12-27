using System.Collections.Generic;
using UnityEngine;

namespace VerdeYPlomo
{
    /// <summary>
    /// Controla la atmósfera neo-noir Mafia III en tiempo real dentro de Unity:
    /// luces direccionales + acentos neón/sirenas, niebla exponencial, lluvia/polvo,
    /// flashes fotográficos en estadios, reflector giratorio y audio noir procedural.
    /// </summary>
    public class AtmosphereController : MonoBehaviour
    {
        private Light _keyLight;
        private Light _rimLight;
        private Transform _fxRoot;
        private ParticleSystem _weatherPS;
        private ParticleSystemRenderer _weatherRenderer;
        private AudioSource _ambientSource;
        private AudioSource _cueSource;

        private readonly List<StrobeEntry> _strobes = new List<StrobeEntry>();
        private readonly List<FlickerEntry> _flickers = new List<FlickerEntry>();
        private readonly List<CrowdFlash> _flashes = new List<CrowdFlash>();
        private Transform _searchlightPivot;

        private Color _baseRimColor = Color.red;
        private float _baseRimIntensity = 0.6f;
        private float _baseKeyIntensity = 1.5f;
        private string _baseWeather = "dust";
        private bool _audioEnabled;

        private class StrobeEntry { public Light light; public bool isRed; public float baseInt; }
        private class FlickerEntry { public Light light; public float baseInt; public float offset; }
        private class CrowdFlash { public Transform tr; public Material mat; public float nextPop; public float life; }

        public bool AudioEnabled => _audioEnabled;

        public void Initialize()
        {
            _fxRoot = new GameObject("Mafia3_AtmosphereFX").transform;
            _fxRoot.SetParent(transform, false);

            // Luz principal cinematográfica con sombras suaves
            var keyGo = new GameObject("M3_KeyLight");
            keyGo.transform.SetParent(transform, false);
            _keyLight = keyGo.AddComponent<Light>();
            _keyLight.type = LightType.Directional;
            _keyLight.shadows = LightShadows.Soft;
            _keyLight.shadowStrength = 0.85f;
            _keyLight.shadowBias = 0.04f;

            // Luz de contorno (rim light rojo/verde/dorado estilo Mafia III)
            var rimGo = new GameObject("M3_RimLight");
            rimGo.transform.SetParent(transform, false);
            _rimLight = rimGo.AddComponent<Light>();
            _rimLight.type = LightType.Directional;
            _rimLight.shadows = LightShadows.None;
            rimGo.transform.rotation = Quaternion.Euler(28f, -135f, 0f);

            BuildWeatherSystem();
            BuildNoirAudio();
        }

        private void BuildWeatherSystem()
        {
            var go = new GameObject("M3_WeatherParticles");
            go.transform.SetParent(transform, false);
            go.transform.position = new Vector3(0f, 38f, 0f);

            _weatherPS = go.AddComponent<ParticleSystem>();
            var main = _weatherPS.main;
            main.maxParticles = 950;
            main.startLifetime = 2.6f;
            main.startSpeed = 28f;
            main.startSize = 0.14f;
            main.simulationSpace = ParticleSystemSimulationSpace.World;
            main.gravityModifier = 0f;

            var emission = _weatherPS.emission;
            emission.rateOverTime = 260f;

            var shape = _weatherPS.shape;
            shape.shapeType = ParticleSystemShapeType.Box;
            shape.scale = new Vector3(130f, 8f, 130f);

            var vel = _weatherPS.velocityOverLifetime;
            vel.enabled = true;
            vel.x = -2.2f;
            vel.y = -28f;
            vel.z = 0f;

            _weatherRenderer = go.GetComponent<ParticleSystemRenderer>();
            var shader = Shader.Find("Universal Render Pipeline/Particles/Unlit")
                      ?? Shader.Find("Particles/Standard Unlit")
                      ?? Shader.Find("Sprites/Default");
            var mat = new Material(shader);
            mat.color = new Color(0.8f, 0.88f, 0.96f, 0.42f);
            _weatherRenderer.material = mat;
            _weatherRenderer.renderMode = ParticleSystemRenderMode.Stretch;
            _weatherRenderer.lengthScale = 6.5f;
        }

        private void BuildNoirAudio()
        {
            _ambientSource = gameObject.AddComponent<AudioSource>();
            _ambientSource.loop = true;
            _ambientSource.playOnAwake = false;
            _ambientSource.volume = 0f;

            // Sintetizar un clip ambiental noir (drone grave en La menor + lluvia filtrada suave)
            int sr = 22050;
            int samples = sr * 4;
            var clip = AudioClip.Create("NoirAmbient", samples, 1, sr, false);
            var buf = new float[samples];
            var rng = new System.Random(1912);
            float lp = 0f;
            for (int i = 0; i < samples; i++)
            {
                float t = (float)i / sr;
                float drone = Mathf.Sin(2f * Mathf.PI * 55f * t) * 0.18f
                            + Mathf.Sin(2f * Mathf.PI * 82.41f * t) * 0.06f
                            + Mathf.Sin(2f * Mathf.PI * 130.81f * t) * 0.035f;
                float raw = (float)(rng.NextDouble() * 2.0 - 1.0);
                lp += (raw - lp) * 0.08f;
                buf[i] = Mathf.Clamp(drone + lp * 0.18f, -0.8f, 0.8f);
            }
            clip.SetData(buf, 0);
            _ambientSource.clip = clip;

            _cueSource = gameObject.AddComponent<AudioSource>();
            _cueSource.loop = false;
            _cueSource.playOnAwake = false;
            _cueSource.volume = 0.45f;
        }

        public bool ToggleAudio()
        {
            _audioEnabled = !_audioEnabled;
            if (_audioEnabled)
            {
                if (!_ambientSource.isPlaying) _ambientSource.Play();
                _ambientSource.volume = 0.42f;
            }
            else
            {
                _ambientSource.volume = 0f;
            }
            return _audioEnabled;
        }

        public void PlayCutsceneCue(string tone)
        {
            if (!_audioEnabled || _cueSource == null) return;
            float[] freqs = tone switch
            {
                "glory"    => new[] { 146.83f, 220.0f, 293.66f, 369.99f },
                "dark"     => new[] { 55.0f, 77.78f, 103.83f },
                "raid"     => new[] { 65.41f, 92.50f, 123.47f },
                "betrayal" => new[] { 73.42f, 110.0f, 130.81f },
                _          => new[] { 130.81f, 196.0f, 246.94f },
            };
            int sr = 22050;
            int len = Mathf.RoundToInt(sr * 2.4f);
            var clip = AudioClip.Create("Cue_" + tone, len, 1, sr, false);
            var buf = new float[len];
            bool pitchDrop = tone == "dark" || tone == "betrayal";
            for (int i = 0; i < len; i++)
            {
                float t = (float)i / sr;
                float norm = t / 2.4f;
                float env = Mathf.Min(1f, t / 0.25f) * Mathf.Pow(1f - norm, 1.8f);
                float sample = 0f;
                for (int n = 0; n < freqs.Length; n++)
                {
                    float f = pitchDrop ? freqs[n] * (1f - 0.05f * norm) : freqs[n];
                    float amp = n == 0 ? 0.28f : 0.12f;
                    sample += Mathf.Sin(2f * Mathf.PI * f * t) * amp;
                }
                buf[i] = Mathf.Clamp(sample * env, -0.9f, 0.9f);
            }
            clip.SetData(buf, 0);
            _cueSource.PlayOneShot(clip, 0.55f);
        }

        public void ApplyPlaceMood(PlaceData place, Camera mainCam)
        {
            ClearFX();
            if (place == null) return;

            Color fogCol = place.fogColor.ToColor();
            RenderSettings.fog = true;
            RenderSettings.fogMode = FogMode.ExponentialSquared;
            RenderSettings.fogColor = fogCol;
            RenderSettings.fogDensity = Mathf.Clamp(place.fogDensity, 0.002f, 0.014f);
            RenderSettings.ambientMode = UnityEngine.Rendering.AmbientMode.Trilight;
            RenderSettings.ambientSkyColor = place.skyHorizon.ToColor() * 0.85f;
            RenderSettings.ambientEquatorColor = fogCol * 1.15f;
            RenderSettings.ambientGroundColor = new Color(0.08f, 0.06f, 0.05f);

            if (mainCam != null)
            {
                mainCam.clearFlags = CameraClearFlags.SolidColor;
                mainCam.backgroundColor = Color.Lerp(place.skyTop.ToColor(), place.skyHorizon.ToColor(), 0.35f);
            }

            _keyLight.color = place.keyColor.ToColor();
            _baseKeyIntensity = Mathf.Clamp(place.keyIntensity * 0.95f, 0.8f, 2.4f);
            _keyLight.intensity = _baseKeyIntensity;
            Vector3 kPos = place.keyPos.ToVector3();
            _keyLight.transform.position = kPos;
            _keyLight.transform.LookAt(Vector3.zero);

            _baseRimColor = place.rimColor.ToColor();
            _baseRimIntensity = Mathf.Clamp(place.rimIntensity * 0.85f, 0.3f, 1.4f);
            _rimLight.color = _baseRimColor;
            _rimLight.intensity = _baseRimIntensity;

            _baseWeather = string.IsNullOrEmpty(place.weather) ? "dust" : place.weather;
            ConfigureWeather(_baseWeather);

            // Luces de acento (vapor de sodio, neón rojo, sirenas)
            if (place.accents != null)
            {
                for (int i = 0; i < place.accents.Length; i++)
                {
                    var a = place.accents[i];
                    var go = new GameObject($"Accent_{i}");
                    go.transform.SetParent(_fxRoot, false);
                    go.transform.position = a.pos.ToVector3();
                    var pl = go.AddComponent<Light>();
                    pl.type = LightType.Point;
                    pl.color = a.color.ToColor();
                    pl.intensity = a.intensity * 1.8f;
                    pl.range = Mathf.Max(18f, a.range);
                    pl.shadows = LightShadows.None;

                    if (!string.IsNullOrEmpty(a.strobe))
                    {
                        _strobes.Add(new StrobeEntry { light = pl, isRed = a.strobe == "red", baseInt = pl.intensity });
                    }
                    else if (place.key == "torre")
                    {
                        _flickers.Add(new FlickerEntry { light = pl, baseInt = pl.intensity, offset = i * 2.7f });
                    }
                }
            }

            // Flashes fotográficos de tribuna en los 4 estadios
            if (place.key == "pascual" || place.key == "palmaseca" || place.key == "bombonera" || place.key == "saopaulo")
            {
                SpawnCrowdFlashes(place.key == "bombonera" ? 28 : 34);
            }

            // Reflector giratorio en Cárcel de Villahermosa
            if (place.searchlight)
            {
                var pivot = new GameObject("PrisonSearchlightPivot");
                pivot.transform.SetParent(_fxRoot, false);
                pivot.transform.position = new Vector3(20f, 18.8f, 20f);
                var sl = pivot.AddComponent<Light>();
                sl.type = LightType.Spot;
                sl.color = new Color(1f, 0.93f, 0.78f);
                sl.intensity = 12f;
                sl.range = 75f;
                sl.spotAngle = 36f;
                pivot.transform.LookAt(new Vector3(-4f, 0.5f, -4f));
                _searchlightPivot = pivot.transform;
            }
        }

        private void ConfigureWeather(string mode)
        {
            if (_weatherPS == null) return;
            var main = _weatherPS.main;
            var vel = _weatherPS.velocityOverLifetime;
            var em = _weatherPS.emission;

            if (mode == "rain")
            {
                main.startSpeed = 0f;
                main.startSize = 0.10f;
                main.startLifetime = 2.1f;
                vel.x = -3.5f;
                vel.y = -32f;
                em.rateOverTime = 360f;
                _weatherRenderer.renderMode = ParticleSystemRenderMode.Stretch;
                _weatherRenderer.lengthScale = 7.5f;
                _weatherRenderer.material.color = new Color(0.78f, 0.86f, 0.95f, 0.45f);
            }
            else
            {
                main.startSpeed = 0f;
                main.startSize = 0.24f;
                main.startLifetime = 4.2f;
                vel.x = 1.4f;
                vel.y = -0.6f;
                em.rateOverTime = 130f;
                _weatherRenderer.renderMode = ParticleSystemRenderMode.Billboard;
                _weatherRenderer.material.color = new Color(1.0f, 0.82f, 0.55f, 0.34f);
            }
        }

        private void SpawnCrowdFlashes(int count)
        {
            var shader = Shader.Find("Universal Render Pipeline/Unlit") ?? Shader.Find("Unlit/Color");
            for (int i = 0; i < count; i++)
            {
                float ang = Random.Range(0f, Mathf.PI * 2f);
                float r = Random.Range(27f, 43f);
                var go = GameObject.CreatePrimitive(PrimitiveType.Sphere);
                go.name = $"Flash_{i}";
                Destroy(go.GetComponent<Collider>());
                go.transform.SetParent(_fxRoot, false);
                go.transform.position = new Vector3(Mathf.Cos(ang) * r * 1.22f, Random.Range(4.5f, 20f), Mathf.Sin(ang) * r * 0.92f);
                go.transform.localScale = Vector3.zero;
                var mat = new Material(shader);
                mat.color = Color.white;
                go.GetComponent<Renderer>().material = mat;
                _flashes.Add(new CrowdFlash { tr = go.transform, mat = mat, nextPop = Random.Range(0.2f, 4.5f), life = 0f });
            }
        }

        private void ClearFX()
        {
            _strobes.Clear();
            _flickers.Clear();
            _flashes.Clear();
            _searchlightPivot = null;
            if (_fxRoot == null) return;
            for (int i = _fxRoot.childCount - 1; i >= 0; i--)
            {
                Destroy(_fxRoot.GetChild(i).gameObject);
            }
        }

        public void ApplyCutsceneBurst(string tone, float env, float time)
        {
            if (tone == "glory")
            {
                _keyLight.intensity = _baseKeyIntensity + 0.75f * env;
                _rimLight.color = new Color(0.95f, 0.75f, 0.32f);
                _rimLight.intensity = _baseRimIntensity + 0.65f * env;
            }
            else if (tone == "dark")
            {
                _rimLight.color = new Color(0.92f, 0.14f, 0.10f);
                _rimLight.intensity = _baseRimIntensity + 1.45f * env;
                ConfigureWeather("rain");
            }
            else if (tone == "raid")
            {
                bool red = Mathf.Sin(time * 14f) > 0f;
                _rimLight.color = red ? new Color(1f, 0.15f, 0.15f) : new Color(0.15f, 0.45f, 1f);
                _rimLight.intensity = _baseRimIntensity + 1.6f * env;
                ConfigureWeather("rain");
            }
            else if (tone == "betrayal")
            {
                _keyLight.intensity = Mathf.Max(0.45f, _baseKeyIntensity - 0.55f * env);
            }
            else
            {
                _rimLight.intensity = _baseRimIntensity + 0.4f * env;
            }
        }

        public void RestoreBaseline()
        {
            _keyLight.intensity = _baseKeyIntensity;
            _rimLight.color = _baseRimColor;
            _rimLight.intensity = _baseRimIntensity;
            ConfigureWeather(_baseWeather);
        }

        public void TickAtmosphere(float dt, float time, bool gloryFlashBoost)
        {
            // Sirenas de policía
            if (_strobes.Count > 0)
            {
                float pulse = Mathf.Sin(time * 11f);
                for (int i = 0; i < _strobes.Count; i++)
                {
                    var s = _strobes[i];
                    bool on = s.isRed ? pulse > 0f : pulse <= 0f;
                    s.light.intensity = on ? s.baseInt * 1.55f : s.baseInt * 0.08f;
                }
            }

            // Parpadeo sutil de neón en Torre de Cali
            for (int i = 0; i < _flickers.Count; i++)
            {
                var f = _flickers[i];
                float n = Mathf.Sin(time * 7.3f + f.offset) * Mathf.Sin(time * 19.1f + f.offset);
                f.light.intensity = f.baseInt * (n > 0.78f ? 0.52f : 1f + 0.08f * Mathf.Sin(time * 2f + f.offset));
            }

            // Flashes de la hinchada en las tribunas
            float rate = gloryFlashBoost ? 4.0f : 1.0f;
            for (int i = 0; i < _flashes.Count; i++)
            {
                var fl = _flashes[i];
                if (fl.life > 0f)
                {
                    fl.life -= dt * 4.5f;
                    float sc = Mathf.Max(0f, fl.life) * 0.85f;
                    fl.tr.localScale = new Vector3(sc, sc, sc);
                }
                else
                {
                    fl.nextPop -= dt * rate;
                    if (fl.nextPop <= 0f)
                    {
                        fl.life = 1f;
                        fl.nextPop = Random.Range(1.4f, 5.0f);
                    }
                }
            }

            // Reflector giratorio de vigilancia en la cárcel
            if (_searchlightPivot != null)
            {
                _searchlightPivot.localRotation = Quaternion.Euler(26f, 225f + Mathf.Sin(time * 0.55f) * 42f, 0f);
            }
        }
    }
}
