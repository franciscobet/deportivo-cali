using System.Collections.Generic;
using UnityEngine;

namespace VerdeYPlomo
{
    /// <summary>
    /// Interfaz completa estilo Mafia III (Dossier 1968 / Cali 1985) para Unity.
    /// No depende de Canvas ni fuentes externas: funciona al instante al dar Play en
    /// Unity 2022.3 LTS y Unity 6, incluyendo barras de cine 2.39:1 y retícula 1ra Persona.
    /// </summary>
    public class Mafia3HUD : MonoBehaviour
    {
        private VerdeYPlomoGame _game;
        private bool _storyCollapsed;
        private bool _dossierOpen;
        private Vector2 _storyScroll;
        private Vector2 _dossierScroll;

        private readonly List<Rect> _uiRects = new List<Rect>();

        private Texture2D _texPanel;
        private Texture2D _texCard;
        private Texture2D _texCardHover;
        private Texture2D _texBrass;
        private Texture2D _texRed;
        private Texture2D _texGreen;
        private Texture2D _texBlack;
        private Texture2D _texBarBg;
        private Texture2D _texWhite;

        private GUIStyle _titleStyle;
        private GUIStyle _h2Style;
        private GUIStyle _kickerStyle;
        private GUIStyle _bodyStyle;
        private GUIStyle _monoStyle;
        private GUIStyle _btnStyle;
        private GUIStyle _btnPrimaryStyle;
        private GUIStyle _choiceStyle;
        private GUIStyle _subtitleStyle;
        private bool _stylesReady;

        public bool ModalOpen => _dossierOpen;

        public void Bind(VerdeYPlomoGame game) => _game = game;

        public bool IsPointerOverUI()
        {
            if (_dossierOpen) return true;
            Vector2 guiMouse = new Vector2(Input.mousePosition.x, Screen.height - Input.mousePosition.y);
            for (int i = 0; i < _uiRects.Count; i++)
            {
                if (_uiRects[i].Contains(guiMouse)) return true;
            }
            return false;
        }

        private Texture2D MakeTex(Color c)
        {
            var t = new Texture2D(1, 1, TextureFormat.RGBA32, false);
            t.SetPixel(0, 0, c);
            t.Apply();
            return t;
        }

        private void EnsureStyles()
        {
            if (_stylesReady) return;
            _stylesReady = true;

            _texPanel = MakeTex(new Color(0.06f, 0.05f, 0.045f, 0.91f));
            _texCard = MakeTex(new Color(0.11f, 0.095f, 0.08f, 0.90f));
            _texCardHover = MakeTex(new Color(0.24f, 0.18f, 0.09f, 0.95f));
            _texBrass = MakeTex(new Color(0.84f, 0.61f, 0.23f, 1f));
            _texRed = MakeTex(new Color(0.77f, 0.17f, 0.17f, 1f));
            _texGreen = MakeTex(new Color(0.18f, 0.68f, 0.38f, 1f));
            _texBlack = MakeTex(new Color(0.02f, 0.018f, 0.016f, 0.98f));
            _texBarBg = MakeTex(new Color(1f, 1f, 1f, 0.14f));
            _texWhite = MakeTex(new Color(0.93f, 0.90f, 0.85f, 1f));

            Color ivory = new Color(0.93f, 0.90f, 0.85f);
            Color brass = new Color(0.84f, 0.61f, 0.23f);
            Color green = new Color(0.20f, 0.75f, 0.43f);

            _titleStyle = new GUIStyle(GUI.skin.label)
            {
                fontSize = 44, fontStyle = FontStyle.Bold, alignment = TextAnchor.MiddleLeft,
                normal = { textColor = ivory },
            };
            _h2Style = new GUIStyle(GUI.skin.label)
            {
                fontSize = 20, fontStyle = FontStyle.Bold, wordWrap = true,
                normal = { textColor = ivory },
            };
            _kickerStyle = new GUIStyle(GUI.skin.label)
            {
                fontSize = 11, fontStyle = FontStyle.Bold,
                normal = { textColor = green },
            };
            _bodyStyle = new GUIStyle(GUI.skin.label)
            {
                fontSize = 14, wordWrap = true,
                normal = { textColor = new Color(0.84f, 0.80f, 0.74f) },
            };
            _monoStyle = new GUIStyle(GUI.skin.label)
            {
                fontSize = 11, fontStyle = FontStyle.Bold,
                normal = { textColor = brass },
            };
            _btnStyle = new GUIStyle(GUI.skin.button)
            {
                fontSize = 12, fontStyle = FontStyle.Bold,
                normal = { background = _texCard, textColor = ivory },
                hover = { background = _texCardHover, textColor = brass },
                active = { background = _texBrass, textColor = Color.black },
                padding = new RectOffset(10, 10, 6, 6),
            };
            _btnPrimaryStyle = new GUIStyle(_btnStyle)
            {
                fontSize = 14,
                normal = { background = _texBrass, textColor = new Color(0.06f, 0.05f, 0.03f) },
                hover = { background = _texWhite, textColor = Color.black },
                padding = new RectOffset(18, 18, 10, 10),
            };
            _choiceStyle = new GUIStyle(_btnStyle)
            {
                fontSize = 13, alignment = TextAnchor.MiddleLeft, wordWrap = true,
                padding = new RectOffset(12, 12, 10, 10),
            };
            _subtitleStyle = new GUIStyle(GUI.skin.label)
            {
                fontSize = 19, fontStyle = FontStyle.Bold, alignment = TextAnchor.MiddleCenter, wordWrap = true,
                normal = { textColor = new Color(0.96f, 0.93f, 0.88f) },
            };
        }

        private void OnGUI()
        {
            if (_game == null) return;
            EnsureStyles();
            _uiRects.Clear();

            float w = Screen.width;
            float h = Screen.height;

            switch (_game.ScreenState)
            {
                case GameScreenState.Title:
                    DrawTitleScreen(w, h);
                    break;
                case GameScreenState.Playing:
                    DrawTopHUD(w);
                    DrawStoryPanel(h);
                    DrawPlayerControlsHint(w, h);
                    if (_dossierOpen) DrawDossierModal(w, h);
                    break;
                case GameScreenState.Cutscene:
                    DrawCutsceneOverlay(w, h);
                    break;
                case GameScreenState.Ending:
                    DrawTopHUD(w);
                    DrawEndingScreen(w, h);
                    if (_dossierOpen) DrawDossierModal(w, h);
                    break;
            }
        }

        private void DrawPanelBox(Rect r, Texture2D leftAccent)
        {
            GUI.DrawTexture(r, _texPanel);
            GUI.DrawTexture(new Rect(r.x, r.y, 3f, r.height), leftAccent);
            GUI.DrawTexture(new Rect(r.x, r.y, r.width, 1f), _texBarBg);
            _uiRects.Add(r);
        }

        private void DrawTitleScreen(float w, float h)
        {
            float pw = Mathf.Min(560f, w - 40f);
            float ph = 325f;
            Rect r = new Rect((w - pw) * 0.5f, (h - ph) * 0.5f, pw, ph);
            DrawPanelBox(r, _texBrass);

            GUILayout.BeginArea(new Rect(r.x + 28f, r.y + 22f, r.width - 56f, r.height - 44f));
            GUILayout.Label("ARCHIVO #1912-2021 · SANTIAGO DE CALI · UNITY 3D URP", _monoStyle);
            GUILayout.Space(4);
            GUILayout.Label("ASOCIACIÓN DEPORTIVO CALI · CRÓNICA NOIR", _kickerStyle);
            GUILayout.Label("VERDE Y PLOMO", _titleStyle);
            GUILayout.Space(4);
            GUILayout.Label("Asume la presidencia del Deportivo Cali en un siglo de títulos, finales de Libertadores y la sombra del cartel. Escenarios modelados en Blender con estética Mafia III, cámara tipo Spider-Man y cinemáticas 2.39:1.", _bodyStyle);
            GUILayout.Space(18);

            GUILayout.BeginHorizontal();
            if (GUILayout.Button("INICIAR EXPEDIENTE", _btnPrimaryStyle, GUILayout.Height(42)))
            {
                _game.StartNewGame();
            }
            if (_game.HasSavedGame)
            {
                GUILayout.Space(10);
                if (GUILayout.Button("REANUDAR PARTIDA", _btnStyle, GUILayout.Height(42)))
                {
                    _game.ContinueSavedGame();
                }
            }
            GUILayout.EndHorizontal();

            GUILayout.Space(12);
            GUILayout.Label("3ra Persona: WASD mover · Arrastra 360° · Shift correr · C cambiar cámara", _monoStyle);
            GUILayout.EndArea();
        }

        private void DrawTopHUD(float w)
        {
            Rect r = new Rect(12f, 10f, w - 24f, 52f);
            GUI.DrawTexture(r, _texPanel);
            GUI.DrawTexture(new Rect(r.x, r.y, r.width, 2f), _texBrass);
            _uiRects.Add(r);

            // Marca + selector rápido de escenario
            GUI.Label(new Rect(r.x + 14f, r.y + 6f, 150f, 14f), "EXPEDIENTE · CALI", _monoStyle);
            GUI.Label(new Rect(r.x + 14f, r.y + 20f, 165f, 24f), "DEPORTIVO CALI", _h2Style);

            float placeX = r.x + 185f;
            if (GUI.Button(new Rect(placeX, r.y + 13f, 26f, 26f), "◀", _btnStyle)) _game.SwitchPlaceByIndex(-1);
            string pName = _game.CurrentPlace != null ? _game.CurrentPlace.name.ToUpperInvariant() : "CALI";
            GUI.Box(new Rect(placeX + 28f, r.y + 13f, 215f, 26f), pName, _btnStyle);
            if (GUI.Button(new Rect(placeX + 245f, r.y + 13f, 26f, 26f), "▶", _btnStyle)) _game.SwitchPlaceByIndex(1);

            // 4 indicadores Mafia III
            if (_game.State != null)
            {
                float sx = placeX + 290f;
                DrawStatBar(sx, r.y + 11f, "DINERO", _game.State.dinero, _texBrass);
                DrawStatBar(sx + 88f, r.y + 11f, "PRESTIGIO", _game.State.prestigio, _texWhite);
                DrawStatBar(sx + 176f, r.y + 11f, "SOSPECHA", _game.State.sospecha, _texRed);
                DrawStatBar(sx + 264f, r.y + 11f, "AFICIÓN", _game.State.aficion, _texGreen);
            }

            // Botones tácticos a la derecha
            float bx = r.xMax - 12f;
            bx -= 98f;
            if (GUI.Button(new Rect(bx, r.y + 12f, 98f, 28f), "EXPEDIENTE", _btnStyle))
                _dossierOpen = !_dossierOpen;

            bx -= 82f;
            string audLabel = _game.Atmosphere.AudioEnabled ? "AUDIO ON" : "AUDIO";
            if (GUI.Button(new Rect(bx, r.y + 12f, 76f, 28f), audLabel, _btnStyle))
                _game.Atmosphere.ToggleAudio();

            bx -= 116f;
            string camShort = _game.CameraController.CameraLabel == "3ra Persona" ? "3RA P."
                            : (_game.CameraController.CameraLabel == "1ra Persona" ? "1RA P." : _game.CameraController.CameraLabel.ToUpperInvariant());
            if (GUI.Button(new Rect(bx, r.y + 12f, 110f, 28f), $"CÁM: {camShort}", _btnStyle))
                _game.CameraController.CycleCamera(_game.ScreenState == GameScreenState.Playing);

            bx -= 66f;
            GUI.enabled = !_game.CameraController.IsPlayerMode;
            string orbLabel = _game.CameraController.AutoOrbit ? "CINE" : "LIBRE";
            if (GUI.Button(new Rect(bx, r.y + 12f, 60f, 28f), orbLabel, _btnStyle))
                _game.CameraController.ToggleAutoOrbit();
            GUI.enabled = true;
        }

        private void DrawStatBar(float x, float y, string label, int value, Texture2D fill)
        {
            GUI.Label(new Rect(x, y, 78f, 16f), $"{label} {value}", _monoStyle);
            GUI.DrawTexture(new Rect(x, y + 20f, 78f, 5f), _texBarBg);
            GUI.DrawTexture(new Rect(x, y + 20f, 78f * Mathf.Clamp01(value / 100f), 5f), fill);
        }

        private void DrawStoryPanel(float h)
        {
            var node = _game.CurrentNode;
            if (node == null) return;

            float pw = 456f;
            float ph = _storyCollapsed ? 76f : Mathf.Min(450f, h - 92f);
            Rect r = new Rect(14f, h - ph - 14f, pw, ph);
            DrawPanelBox(r, _texRed);

            // Cabecera año + capítulo + título + minimizar
            GUI.Label(new Rect(r.x + 16f, r.y + 12f, 92f, 44f), node.year, _titleStyle);
            GUI.Label(new Rect(r.x + 114f, r.y + 12f, pw - 160f, 16f), node.chapter.ToUpperInvariant(), _kickerStyle);
            GUI.Label(new Rect(r.x + 114f, r.y + 28f, pw - 160f, 36f), node.title.ToUpperInvariant(), _h2Style);

            if (GUI.Button(new Rect(r.xMax - 38f, r.y + 14f, 26f, 26f), _storyCollapsed ? "+" : "−", _btnStyle))
                _storyCollapsed = !_storyCollapsed;

            if (_storyCollapsed) return;

            Rect bodyRect = new Rect(r.x + 16f, r.y + 72f, r.width - 32f, r.height - 86f);
            GUILayout.BeginArea(bodyRect);
            _storyScroll = GUILayout.BeginScrollView(_storyScroll);

            if (node.text != null)
            {
                foreach (var p in node.text)
                {
                    GUILayout.Label(p, _bodyStyle);
                    GUILayout.Space(8);
                }
            }

            GUILayout.Space(6);
            var choices = _game.GetVisibleChoices();
            foreach (var c in choices)
            {
                string tags = FormatFxTags(c);
                string caption = string.IsNullOrEmpty(tags) ? c.text : $"{c.text}\n[{tags}]";
                if (GUILayout.Button(caption, _choiceStyle))
                {
                    _game.SelectChoice(c);
                }
                GUILayout.Space(6);
            }

            GUILayout.EndScrollView();
            GUILayout.EndArea();
        }

        private string FormatFxTags(ChoiceData c)
        {
            var parts = new List<string>();
            if (c.dinero != 0) parts.Add($"DIN {(c.dinero > 0 ? "+" : "−")}");
            if (c.prestigio != 0) parts.Add($"PRE {(c.prestigio > 0 ? "+" : "−")}");
            if (c.sospecha != 0) parts.Add($"SOS {(c.sospecha > 0 ? "+" : "−")}");
            if (c.aficion != 0) parts.Add($"AFI {(c.aficion > 0 ? "+" : "−")}");
            return string.Join(" · ", parts);
        }

        private void DrawPlayerControlsHint(float w, float h)
        {
            if (!_game.CameraController.IsPlayerMode) return;
            bool isTp = _game.CameraController.Mode == CameraViewMode.ThirdPerson;

            if (!isTp)
            {
                // Retícula discreta de latón en 1ra Persona
                GUI.DrawTexture(new Rect(w * 0.5f - 2f, h * 0.5f - 2f, 4f, 4f), _texBrass);
            }

            string text = isTp
                ? "3RA PERSONA  |  WASD mover · Arrastra cámara 360° · Shift correr · Rueda zoom · C cámara"
                : "1RA PERSONA  |  WASD caminar · Arrastra mirar 360° · Shift correr · C cámara";
            float hw = isTp ? 540f : 460f;
            Rect hr = new Rect(w - hw - 14f, h - 38f, hw, 26f);
            GUI.DrawTexture(hr, _texPanel);
            GUI.DrawTexture(new Rect(hr.x, hr.y, 3f, hr.height), _texBrass);
            GUI.Label(new Rect(hr.x + 12f, hr.y + 4f, hr.width - 20f, 18f), text, _monoStyle);
        }

        private void DrawCutsceneOverlay(float w, float h)
        {
            var cine = _game.Cutscene.CurrentData;
            if (cine == null) return;

            float barH = Mathf.Clamp(h * 0.11f, 54f, 92f);
            GUI.DrawTexture(new Rect(0f, 0f, w, barH), _texBlack);
            GUI.DrawTexture(new Rect(0f, barH, w, 1f), _texBrass);

            GUI.DrawTexture(new Rect(0f, h - barH, w, barH), _texBlack);
            GUI.DrawTexture(new Rect(0f, h - barH - 1f, w, 1f), _texBrass);

            GUI.Label(new Rect(24f, barH * 0.5f - 9f, 300f, 20f), "35MM · EXPEDIENTE EN CURSO", _monoStyle);
            Rect skipRect = new Rect(w - 134f, barH * 0.5f - 15f, 110f, 30f);
            _uiRects.Add(skipRect);
            if (GUI.Button(skipRect, "SALTAR ▸", _btnStyle))
            {
                _game.Cutscene.Skip(invokeCallback: true);
            }

            // Subtítulo documental y barra de progreso sobre la barra inferior
            float capY = h - barH - 96f;
            GUI.DrawTexture(new Rect(0f, capY, w, 96f), _texPanel);
            Texture2D accent = cine.tone == "dark" ? _texRed : (cine.tone == "glory" || cine.tone == "clean" ? _texGreen : _texBrass);

            string stamp = string.IsNullOrEmpty(cine.stamp) ? "ARCHIVO · CALI" : cine.stamp;
            GUI.Label(new Rect(w * 0.5f - 280f, capY + 10f, 440f, 20f), stamp, _monoStyle);
            GUI.DrawTexture(new Rect(w * 0.5f + 165f, capY + 17f, 110f, 4f), _texBarBg);
            GUI.DrawTexture(new Rect(w * 0.5f + 165f, capY + 17f, 110f * _game.Cutscene.Progress, 4f), accent);

            GUI.Label(new Rect(w * 0.5f - 380f, capY + 34f, 760f, 56f), cine.subtitle ?? "", _subtitleStyle);
        }

        private void DrawEndingScreen(float w, float h)
        {
            var e = _game.CurrentEnding;
            if (e == null) return;

            float pw = Mathf.Min(560f, w - 40f);
            float ph = 310f;
            Rect r = new Rect((w - pw) * 0.5f, (h - ph) * 0.5f, pw, ph);
            DrawPanelBox(r, _texRed);

            GUILayout.BeginArea(new Rect(r.x + 28f, r.y + 22f, r.width - 56f, r.height - 44f));
            GUILayout.Label($"{e.kicker.ToUpperInvariant()}  ·  SENTENCIA", _monoStyle);
            GUILayout.Space(6);
            GUILayout.Label(e.title.ToUpperInvariant(), _titleStyle);
            GUILayout.Space(6);
            GUILayout.Label(e.text, _bodyStyle);
            GUILayout.Space(16);

            if (_game.State != null)
            {
                GUILayout.Label($"DINERO: {_game.State.dinero}   ·   PRESTIGIO: {_game.State.prestigio}   ·   SOSPECHA: {_game.State.sospecha}   ·   AFICIÓN: {_game.State.aficion}", _monoStyle);
            }
            GUILayout.Space(18);

            GUILayout.BeginHorizontal();
            if (GUILayout.Button("VER EXPEDIENTE", _btnStyle, GUILayout.Height(40))) _dossierOpen = true;
            GUILayout.Space(10);
            if (GUILayout.Button("NUEVO EXPEDIENTE", _btnPrimaryStyle, GUILayout.Height(40))) _game.StartNewGame();
            GUILayout.EndHorizontal();
            GUILayout.EndArea();
        }

        private void DrawDossierModal(float w, float h)
        {
            float pw = Mathf.Min(520f, w - 40f);
            float ph = Mathf.Min(460f, h - 100f);
            Rect r = new Rect((w - pw) * 0.5f, (h - ph) * 0.5f, pw, ph);
            DrawPanelBox(r, _texBrass);

            GUILayout.BeginArea(new Rect(r.x + 22f, r.y + 18f, r.width - 44f, r.height - 36f));
            GUILayout.Label("REGISTRO HISTÓRICO", _monoStyle);
            GUILayout.Label("EXPEDIENTE DE DECISIONES", _h2Style);
            GUILayout.Space(10);

            _dossierScroll = GUILayout.BeginScrollView(_dossierScroll, GUILayout.Height(r.height - 140f));
            if (_game.State == null || _game.State.path == null || _game.State.path.Count == 0)
            {
                GUILayout.Label("Aún no hay decisiones registradas.", _bodyStyle);
            }
            else
            {
                foreach (var rec in _game.State.path)
                {
                    GUILayout.Label($"{rec.year} · {rec.title.ToUpperInvariant()}", _monoStyle);
                    GUILayout.Label(rec.choice, _bodyStyle);
                    GUILayout.Space(8);
                }
            }
            GUILayout.EndScrollView();

            GUILayout.Space(10);
            if (GUILayout.Button("CERRAR ARCHIVO", _btnPrimaryStyle, GUILayout.Height(36)))
                _dossierOpen = false;
            GUILayout.EndArea();
        }
    }
}
