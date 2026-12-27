using System.Collections.Generic;
using System.IO;
using UnityEngine;

namespace VerdeYPlomo
{
    public enum GameScreenState { Title, Playing, Cutscene, Ending }

    /// <summary>
    /// Controlador principal de Verde y Plomo — Deportivo Cali en Unity.
    /// Carga story_data.json y places_data.json desde StreamingAssets, gestiona los 8 escenarios 3D,
    /// el personaje tipo Spider-Man, las 21 decisiones, cinemáticas 2.39:1 y los 7 finales.
    /// </summary>
    public class VerdeYPlomoGame : MonoBehaviour
    {
        private const string SAVE_KEY = "cali_mafia3_unity_save";

        [Header("Referencias opcionales (se crean automáticamente si están vacías)")]
        public Camera MainCamera;
        public GameObject[] StagePrefabs;

        private StoryDatabase _story;
        private PlacesDatabase _placesDb;
        private readonly Dictionary<string, StoryNodeData> _nodeMap = new Dictionary<string, StoryNodeData>();
        private readonly Dictionary<string, PlaceData> _placeMap = new Dictionary<string, PlaceData>();
        private readonly Dictionary<string, EndingData> _endingMap = new Dictionary<string, EndingData>();
        private readonly Dictionary<string, GameObject> _stageCache = new Dictionary<string, GameObject>();

        private AtmosphereController _atmosphere;
        private ProtagonistRig _protagonist;
        private SpiderCamController _camCtrl;
        private CutsceneDirector _cutscene;
        private Mafia3HUD _hud;

        private Transform _stageRoot;
        private GameObject _activeStage;
        private string _currentPlaceKey = "torre";

        public GameScreenState ScreenState { get; private set; } = GameScreenState.Title;
        public SaveStateData State { get; private set; }
        public StoryNodeData CurrentNode { get; private set; }
        public EndingData CurrentEnding { get; private set; }
        public PlaceData CurrentPlace => _placeMap.TryGetValue(_currentPlaceKey, out var p) ? p : null;
        public PlaceData[] AllPlaces => _placesDb != null ? _placesDb.places : new PlaceData[0];
        public bool HasSavedGame => PlayerPrefs.HasKey(SAVE_KEY);

        public SpiderCamController CameraController => _camCtrl;
        public CutsceneDirector Cutscene => _cutscene;
        public AtmosphereController Atmosphere => _atmosphere;

        private void Awake()
        {
            if (MainCamera == null) MainCamera = Camera.main;
            if (MainCamera == null)
            {
                var camGo = new GameObject("Main Camera");
                camGo.tag = "MainCamera";
                MainCamera = camGo.AddComponent<Camera>();
                camGo.AddComponent<AudioListener>();
            }
            MainCamera.nearClipPlane = 0.25f;
            MainCamera.farClipPlane = 600f;

            _stageRoot = new GameObject("VerdeYPlomo_StageRoot").transform;

            _atmosphere = gameObject.AddComponent<AtmosphereController>();
            _atmosphere.Initialize();

            var playerGo = new GameObject("Protagonist_ElPresidente");
            _protagonist = playerGo.AddComponent<ProtagonistRig>();
            _protagonist.BuildCharacter();
            _protagonist.SetVisible(false);

            _camCtrl = gameObject.AddComponent<SpiderCamController>();
            _camCtrl.TargetCamera = MainCamera;
            _camCtrl.Protagonist = _protagonist;

            _cutscene = gameObject.AddComponent<CutsceneDirector>();
            _cutscene.TargetCamera = MainCamera;
            _cutscene.Atmosphere = _atmosphere;
            _cutscene.Protagonist = _protagonist;

            _hud = gameObject.AddComponent<Mafia3HUD>();
            _hud.Bind(this);

            LoadDatabases();
            IndexPreassignedStages();
        }

        private void Start()
        {
            ScreenState = GameScreenState.Title;
            LoadPlace("torre", CameraViewMode.Orbit, showCharacter: false);
        }

        private void LoadDatabases()
        {
            string storyPath = Path.Combine(Application.streamingAssetsPath, "story_data.json");
            string placesPath = Path.Combine(Application.streamingAssetsPath, "places_data.json");

            if (File.Exists(storyPath))
            {
                _story = JsonUtility.FromJson<StoryDatabase>(File.ReadAllText(storyPath));
                if (_story.nodes != null)
                {
                    foreach (var n in _story.nodes) _nodeMap[n.id] = n;
                }
                if (_story.endings != null)
                {
                    foreach (var e in _story.endings) _endingMap[e.id] = e;
                }
            }
            else
            {
                Debug.LogError($"[VerdeYPlomo] No se encontró {storyPath}");
            }

            if (File.Exists(placesPath))
            {
                _placesDb = JsonUtility.FromJson<PlacesDatabase>(File.ReadAllText(placesPath));
                if (_placesDb.places != null)
                {
                    foreach (var p in _placesDb.places) _placeMap[p.key] = p;
                }
            }
            else
            {
                Debug.LogError($"[VerdeYPlomo] No se encontró {placesPath}");
            }
        }

        private void IndexPreassignedStages()
        {
            if (StagePrefabs == null) return;
            foreach (var pf in StagePrefabs)
            {
                if (pf == null) continue;
                string key = pf.name.Replace("SM_", "").ToLowerInvariant();
                _stageCache[key] = pf;
            }
        }

        public void LoadPlace(string key, CameraViewMode desiredMode, bool showCharacter)
        {
            if (!_placeMap.TryGetValue(key, out var place))
            {
                if (!_placeMap.TryGetValue("torre", out place)) return;
            }

            _currentPlaceKey = place.key;
            _atmosphere.ApplyPlaceMood(place, MainCamera);
            SwapStageGeometry(place);
            _camCtrl.SetupPlace(place, desiredMode, showCharacter);
        }

        private void SwapStageGeometry(PlaceData place)
        {
            if (_activeStage != null)
            {
                Destroy(_activeStage);
                _activeStage = null;
            }

            // 1) Buscar prefab asignado por VerdeYPlomoSetup o en Resources/Models/SM_<key>
            if (_stageCache.TryGetValue(place.key, out var assigned) && assigned != null)
            {
                _activeStage = Instantiate(assigned, Vector3.zero, Quaternion.identity, _stageRoot);
                return;
            }

            var res = Resources.Load<GameObject>($"Models/SM_{place.key}");
            if (res != null)
            {
                _activeStage = Instantiate(res, Vector3.zero, Quaternion.identity, _stageRoot);
                return;
            }

            // 2) Fallback: si ya existe un objeto SM_<key> en la escena activa, mostrarlo
            var existing = GameObject.Find($"SM_{place.key}");
            if (existing != null) existing.SetActive(true);
        }

        public void StartNewGame()
        {
            _cutscene.Skip(invokeCallback: false);
            State = new SaveStateData
            {
                node = _story != null ? _story.startNode : "start",
                dinero = _story != null ? _story.startDinero : 35,
                prestigio = _story != null ? _story.startPrestigio : 30,
                sospecha = _story != null ? _story.startSospecha : 5,
                aficion = _story != null ? _story.startAficion : 55,
            };
            SaveProgress();
            EnterCurrentNode();
        }

        public void ContinueSavedGame()
        {
            if (!HasSavedGame) { StartNewGame(); return; }
            State = JsonUtility.FromJson<SaveStateData>(PlayerPrefs.GetString(SAVE_KEY));
            if (State == null) { StartNewGame(); return; }
            EnterCurrentNode();
        }

        private void SaveProgress()
        {
            if (State == null) return;
            PlayerPrefs.SetString(SAVE_KEY, JsonUtility.ToJson(State));
            PlayerPrefs.Save();
        }

        private void EnterCurrentNode()
        {
            if (State.node == "END" || !_nodeMap.TryGetValue(State.node, out var node))
            {
                TriggerEnding();
                return;
            }

            CurrentNode = node;
            CurrentEnding = null;
            ScreenState = GameScreenState.Playing;
            CameraViewMode targetMode = _camCtrl.IsPlayerMode ? _camCtrl.Mode : CameraViewMode.ThirdPerson;
            LoadPlace(node.place, targetMode, showCharacter: true);
        }

        public List<ChoiceData> GetVisibleChoices()
        {
            var list = new List<ChoiceData>();
            if (CurrentNode == null || CurrentNode.choices == null || State == null) return list;
            foreach (var c in CurrentNode.choices)
            {
                if (c.condition == "has_narco_or_dinerosucio")
                {
                    if (!(State.HasFlag("narco") || State.HasFlag("dinerosucio"))) continue;
                }
                else if (c.condition == "no_narco_and_no_dinerosucio")
                {
                    if (State.HasFlag("narco") || State.HasFlag("dinerosucio")) continue;
                }
                list.Add(c);
            }
            return list;
        }

        public void SelectChoice(ChoiceData choice)
        {
            if (ScreenState != GameScreenState.Playing || choice == null) return;

            State.path.Add(new DecisionRecord
            {
                year = CurrentNode.year,
                title = CurrentNode.title,
                choice = choice.text,
            });
            State.dinero = Mathf.Clamp(State.dinero + choice.dinero, 0, 100);
            State.prestigio = Mathf.Clamp(State.prestigio + choice.prestigio, 0, 100);
            State.sospecha = Mathf.Clamp(State.sospecha + choice.sospecha, 0, 100);
            State.aficion = Mathf.Clamp(State.aficion + choice.aficion, 0, 100);
            if (choice.setFlags != null)
            {
                foreach (var f in choice.setFlags) State.AddFlag(f);
            }
            State.node = choice.next;
            SaveProgress();

            if (choice.cine != null)
            {
                ScreenState = GameScreenState.Cutscene;
                _cutscene.Play(choice.cine, EnterCurrentNode);
            }
            else
            {
                EnterCurrentNode();
            }
        }

        private EndingData ComputeEnding()
        {
            string id = "supervivencia";
            if (State.sospecha >= 70) id = "prision";
            else if (State.HasFlag("testigo")) id = "redencion";
            else if (State.HasFlag("vendido") && State.aficion < 40) id = "traicion";
            else if (State.HasFlag("narco") && State.dinero >= 65) id = "oscuro";
            else if (State.aficion < 25) id = "olvido";
            else if (State.HasFlag("limpio") && State.prestigio >= 55) id = "leyenda";

            return _endingMap.TryGetValue(id, out var e) ? e : null;
        }

        private void TriggerEnding()
        {
            CurrentEnding = ComputeEnding();
            PlayerPrefs.DeleteKey(SAVE_KEY);
            if (CurrentEnding == null)
            {
                ScreenState = GameScreenState.Ending;
                return;
            }

            LoadPlace(CurrentEnding.place, CameraViewMode.Orbit, showCharacter: true);
            if (CurrentEnding.cine != null)
            {
                ScreenState = GameScreenState.Cutscene;
                _cutscene.Play(CurrentEnding.cine, () =>
                {
                    ScreenState = GameScreenState.Ending;
                    LoadPlace(CurrentEnding.place, CameraViewMode.Orbit, showCharacter: false);
                });
            }
            else
            {
                ScreenState = GameScreenState.Ending;
            }
        }

        public void SwitchPlaceByIndex(int delta)
        {
            var places = AllPlaces;
            if (places.Length == 0 || ScreenState == GameScreenState.Cutscene) return;
            int idx = 0;
            for (int i = 0; i < places.Length; i++)
            {
                if (places[i].key == _currentPlaceKey) { idx = i; break; }
            }
            idx = (idx + delta + places.Length) % places.Length;
            LoadPlace(places[idx].key, _camCtrl.Mode, ScreenState == GameScreenState.Playing);
        }

        private void Update()
        {
            float dt = Mathf.Min(Time.deltaTime, 0.05f);
            float elapsed = Time.time;

            if (ScreenState == GameScreenState.Cutscene)
            {
                if (Input.GetKeyDown(KeyCode.Space) || Input.GetKeyDown(KeyCode.Escape))
                {
                    _cutscene.Skip(invokeCallback: true);
                }
                else
                {
                    _cutscene.TickCutscene(dt, elapsed);
                }
            }
            else
            {
                if (ScreenState == GameScreenState.Playing && Input.GetKeyDown(KeyCode.C))
                {
                    _camCtrl.CycleCamera(showCharacter: true);
                }
                bool blocked = ScreenState != GameScreenState.Playing || (_hud != null && _hud.ModalOpen);
                bool overUI = _hud != null && _hud.IsPointerOverUI();
                _camCtrl.TickCamera(dt, elapsed, blocked, overUI);
            }

            _atmosphere.TickAtmosphere(dt, elapsed, _cutscene.IsGloryTone);
        }
    }
}
