using UnityEngine;

namespace VerdeYPlomo
{
    /// <summary>
    /// Construye y anima en tiempo real al personaje 3D articulado ("El Presidente")
    /// con estética Mafia III (gabardina oscura, camisa blanca, corbata verde esmeralda
    /// del Deportivo Cali, pisacorbatas dorado y gafas aviador). Frente local = +Z en Unity.
    /// </summary>
    public class ProtagonistRig : MonoBehaviour
    {
        private Transform _body;
        private Transform _torso;
        private Transform _head;
        private Transform _hipL, _kneeL, _hipR, _kneeR;
        private Transform _shL, _elbL, _shR, _elbR;
        private Transform _tailL, _tailR;
        private float _stridePhase;

        public float StridePhase => _stridePhase;

        public void BuildCharacter()
        {
            var shader = Shader.Find("Universal Render Pipeline/Lit") ?? Shader.Find("Standard");

            Material MakeMat(Color c, float smoothness, float metallic = 0f)
            {
                var m = new Material(shader);
                if (m.HasProperty("_BaseColor")) m.SetColor("_BaseColor", c);
                else m.color = c;
                if (m.HasProperty("_Smoothness")) m.SetFloat("_Smoothness", smoothness);
                if (m.HasProperty("_Glossiness")) m.SetFloat("_Glossiness", smoothness);
                if (m.HasProperty("_Metallic")) m.SetFloat("_Metallic", metallic);
                return m;
            }

            var coatMat = MakeMat(new Color(0.10f, 0.098f, 0.09f), 0.22f, 0.08f);
            var trimMat = MakeMat(new Color(0.14f, 0.135f, 0.125f), 0.28f, 0.12f);
            var pantsMat = MakeMat(new Color(0.08f, 0.08f, 0.09f), 0.18f, 0.05f);
            var shirtMat = MakeMat(new Color(0.92f, 0.90f, 0.85f), 0.35f, 0.02f);
            var tieMat = MakeMat(new Color(0.10f, 0.56f, 0.30f), 0.55f, 0.12f);
            var brassMat = MakeMat(new Color(0.84f, 0.61f, 0.23f), 0.78f, 0.88f);
            var shoeMat = MakeMat(new Color(0.05f, 0.045f, 0.04f), 0.72f, 0.22f);
            var skinMat = MakeMat(new Color(0.79f, 0.58f, 0.43f), 0.38f, 0.02f);
            var hairMat = MakeMat(new Color(0.09f, 0.07f, 0.055f), 0.34f, 0.05f);
            var shadesMat = MakeMat(new Color(0.03f, 0.04f, 0.06f), 0.92f, 0.88f);

            Transform AddPart(Transform parent, PrimitiveType prim, Material mat, Vector3 pos, Vector3 scale, Vector3? rot = null)
            {
                var go = GameObject.CreatePrimitive(prim);
                Destroy(go.GetComponent<Collider>());
                go.transform.SetParent(parent, false);
                go.transform.localPosition = pos;
                go.transform.localScale = scale;
                if (rot.HasValue) go.transform.localEulerAngles = rot.Value;
                var r = go.GetComponent<Renderer>();
                r.sharedMaterial = mat;
                r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.On;
                r.receiveShadows = true;
                return go.transform;
            }

            _body = new GameObject("Body").transform;
            _body.SetParent(transform, false);

            // Piernas articuladas (frente local = +Z)
            (_hipL, _kneeL) = BuildLeg(-1f, pantsMat, shoeMat, AddPart);
            (_hipR, _kneeR) = BuildLeg(1f, pantsMat, shoeMat, AddPart);

            // Pelvis y cinturón con hebilla de latón
            AddPart(_body, PrimitiveType.Cube, pantsMat, new Vector3(0f, 0.94f, 0f), new Vector3(0.36f, 0.16f, 0.22f));
            AddPart(_body, PrimitiveType.Cube, shoeMat, new Vector3(0f, 0.99f, 0f), new Vector3(0.375f, 0.045f, 0.232f));
            AddPart(_body, PrimitiveType.Cube, brassMat, new Vector3(0f, 0.99f, 0.118f), new Vector3(0.06f, 0.052f, 0.02f));

            // Torso: gabardina noir de hombros marcados + corbata verde Deportivo Cali
            _torso = new GameObject("Torso").transform;
            _torso.SetParent(_body, false);
            _torso.localPosition = new Vector3(0f, 1.01f, 0f);

            AddPart(_torso, PrimitiveType.Cube, coatMat, new Vector3(0f, 0.25f, -0.005f), new Vector3(0.45f, 0.50f, 0.24f));
            AddPart(_torso, PrimitiveType.Cube, coatMat, new Vector3(0f, 0.46f, -0.005f), new Vector3(0.52f, 0.11f, 0.25f));
            AddPart(_torso, PrimitiveType.Cube, shirtMat, new Vector3(0f, 0.35f, 0.112f), new Vector3(0.15f, 0.30f, 0.04f));
            AddPart(_torso, PrimitiveType.Cube, tieMat, new Vector3(0f, 0.33f, 0.128f), new Vector3(0.052f, 0.27f, 0.022f));
            AddPart(_torso, PrimitiveType.Cube, brassMat, new Vector3(0f, 0.33f, 0.132f), new Vector3(0.058f, 0.014f, 0.025f));

            // Solapas y escudo verde-dorado en el pecho izquierdo
            AddPart(_torso, PrimitiveType.Cube, trimMat, new Vector3(-0.115f, 0.35f, 0.118f), new Vector3(0.10f, 0.30f, 0.03f), new Vector3(0f, 0f, 8f));
            AddPart(_torso, PrimitiveType.Cube, trimMat, new Vector3(0.115f, 0.35f, 0.118f), new Vector3(0.10f, 0.30f, 0.03f), new Vector3(0f, 0f, -8f));
            AddPart(_torso, PrimitiveType.Cube, tieMat, new Vector3(-0.125f, 0.38f, 0.134f), new Vector3(0.042f, 0.048f, 0.015f));
            AddPart(_torso, PrimitiveType.Cube, brassMat, new Vector3(-0.125f, 0.38f, 0.138f), new Vector3(0.022f, 0.022f, 0.018f));
            // Cuello levantado de la gabardina (icónico desde atrás con cámara Spider-Man)
            AddPart(_torso, PrimitiveType.Cube, trimMat, new Vector3(0f, 0.52f, -0.035f), new Vector3(0.24f, 0.09f, 0.19f));

            // Faldones traseros de la gabardina (-Z = espalda)
            _tailL = new GameObject("CoatTailL").transform;
            _tailL.SetParent(_torso, false);
            _tailL.localPosition = new Vector3(-0.11f, 0.04f, -0.09f);
            AddPart(_tailL, PrimitiveType.Cube, coatMat, new Vector3(0f, -0.18f, -0.01f), new Vector3(0.21f, 0.36f, 0.05f));

            _tailR = new GameObject("CoatTailR").transform;
            _tailR.SetParent(_torso, false);
            _tailR.localPosition = new Vector3(0.11f, 0.04f, -0.09f);
            AddPart(_tailR, PrimitiveType.Cube, coatMat, new Vector3(0f, -0.18f, -0.01f), new Vector3(0.21f, 0.36f, 0.05f));

            // Brazos articulados
            (_shL, _elbL) = BuildArm(-1f, coatMat, shirtMat, skinMat, AddPart);
            (_shR, _elbR) = BuildArm(1f, coatMat, shirtMat, skinMat, AddPart);

            // Cabeza + cabello peinado clásico + gafas aviador Mafia III
            _head = new GameObject("Head").transform;
            _head.SetParent(_torso, false);
            _head.localPosition = new Vector3(0f, 0.54f, 0f);
            AddPart(_head, PrimitiveType.Cylinder, skinMat, new Vector3(0f, 0.04f, 0f), new Vector3(0.115f, 0.045f, 0.115f));
            AddPart(_head, PrimitiveType.Sphere, skinMat, new Vector3(0f, 0.175f, 0.005f), new Vector3(0.23f, 0.28f, 0.25f));
            AddPart(_head, PrimitiveType.Cube, skinMat, new Vector3(0f, 0.165f, 0.125f), new Vector3(0.026f, 0.045f, 0.032f));
            AddPart(_head, PrimitiveType.Sphere, hairMat, new Vector3(0f, 0.215f, -0.012f), new Vector3(0.245f, 0.215f, 0.265f));
            AddPart(_head, PrimitiveType.Cube, hairMat, new Vector3(0f, 0.17f, -0.068f), new Vector3(0.22f, 0.11f, 0.11f));
            AddPart(_head, PrimitiveType.Cube, shadesMat, new Vector3(-0.046f, 0.19f, 0.118f), new Vector3(0.075f, 0.042f, 0.018f));
            AddPart(_head, PrimitiveType.Cube, shadesMat, new Vector3(0.046f, 0.19f, 0.118f), new Vector3(0.075f, 0.042f, 0.018f));
            AddPart(_head, PrimitiveType.Cube, brassMat, new Vector3(0f, 0.204f, 0.118f), new Vector3(0.175f, 0.010f, 0.016f));
        }

        private delegate Transform PartBuilder(Transform p, PrimitiveType prim, Material m, Vector3 pos, Vector3 scale, Vector3? rot = null);

        private (Transform, Transform) BuildLeg(float side, Material pants, Material shoe, PartBuilder add)
        {
            var hip = new GameObject(side < 0 ? "HipL" : "HipR").transform;
            hip.SetParent(_body, false);
            hip.localPosition = new Vector3(side * 0.115f, 0.92f, 0f);
            add(hip, PrimitiveType.Cylinder, pants, new Vector3(0f, -0.22f, 0f), new Vector3(0.16f, 0.225f, 0.16f));

            var knee = new GameObject(side < 0 ? "KneeL" : "KneeR").transform;
            knee.SetParent(hip, false);
            knee.localPosition = new Vector3(0f, -0.44f, 0f);
            add(knee, PrimitiveType.Cylinder, pants, new Vector3(0f, -0.21f, 0f), new Vector3(0.125f, 0.21f, 0.125f));
            add(knee, PrimitiveType.Cube, shoe, new Vector3(0f, -0.44f, 0.045f), new Vector3(0.11f, 0.08f, 0.25f));
            return (hip, knee);
        }

        private (Transform, Transform) BuildArm(float side, Material coat, Material shirt, Material skin, PartBuilder add)
        {
            var sh = new GameObject(side < 0 ? "ShoulderL" : "ShoulderR").transform;
            sh.SetParent(_torso, false);
            sh.localPosition = new Vector3(side * 0.275f, 0.44f, 0f);
            add(sh, PrimitiveType.Cylinder, coat, new Vector3(0f, -0.15f, 0f), new Vector3(0.125f, 0.155f, 0.125f));

            var elb = new GameObject(side < 0 ? "ElbowL" : "ElbowR").transform;
            elb.SetParent(sh, false);
            elb.localPosition = new Vector3(0f, -0.30f, 0f);
            add(elb, PrimitiveType.Cylinder, coat, new Vector3(0f, -0.135f, 0f), new Vector3(0.105f, 0.135f, 0.105f));
            add(elb, PrimitiveType.Cylinder, shirt, new Vector3(0f, -0.275f, 0f), new Vector3(0.09f, 0.018f, 0.09f));
            add(elb, PrimitiveType.Sphere, skin, new Vector3(0f, -0.32f, 0f), new Vector3(0.09f, 0.09f, 0.09f));
            return (sh, elb);
        }

        public void SetVisible(bool visible)
        {
            if (_body != null) _body.gameObject.SetActive(visible);
        }

        public void Animate(float dt, float elapsed, float horizSpeed, bool sprinting)
        {
            if (_body == null) return;
            float k = Mathf.Clamp01(dt * 12f);

            if (horizSpeed > 0.28f)
            {
                float norm = Mathf.Min(1.45f, horizSpeed / 7.2f);
                _stridePhase += dt * (sprinting ? 13.0f : 8.6f);
                float s = Mathf.Sin(_stridePhase);
                float c = Mathf.Cos(_stridePhase);
                float legDeg = (sprinting ? 48f : 29f) * Mathf.Min(1f, norm);
                float armDeg = (sprinting ? 44f : 24f) * Mathf.Min(1f, norm);

                _hipL.localRotation = Quaternion.Slerp(_hipL.localRotation, Quaternion.Euler(-s * legDeg, 0f, 0f), k);
                _hipR.localRotation = Quaternion.Slerp(_hipR.localRotation, Quaternion.Euler(s * legDeg, 0f, 0f), k);
                _kneeL.localRotation = Quaternion.Slerp(_kneeL.localRotation, Quaternion.Euler(Mathf.Max(0f, -c) * (sprinting ? 48f : 25f), 0f, 0f), k);
                _kneeR.localRotation = Quaternion.Slerp(_kneeR.localRotation, Quaternion.Euler(Mathf.Max(0f, c) * (sprinting ? 48f : 25f), 0f, 0f), k);

                _shL.localRotation = Quaternion.Slerp(_shL.localRotation, Quaternion.Euler(s * armDeg, 0f, -5f), k);
                _shR.localRotation = Quaternion.Slerp(_shR.localRotation, Quaternion.Euler(-s * armDeg, 0f, 5f), k);
                float bend = sprinting ? -46f : -18f;
                _elbL.localRotation = Quaternion.Slerp(_elbL.localRotation, Quaternion.Euler(bend - Mathf.Max(0f, s) * 16f, 0f, 0f), k);
                _elbR.localRotation = Quaternion.Slerp(_elbR.localRotation, Quaternion.Euler(bend - Mathf.Max(0f, -s) * 16f, 0f, 0f), k);

                float lean = sprinting ? 10f : 3.5f;
                _torso.localRotation = Quaternion.Slerp(_torso.localRotation, Quaternion.Euler(lean, s * 5f, 0f), k);
                _body.localPosition = Vector3.Lerp(_body.localPosition, new Vector3(0f, Mathf.Abs(s) * (sprinting ? 0.065f : 0.036f), 0f), k);
                _head.localRotation = Quaternion.Slerp(_head.localRotation, Quaternion.Euler(0f, -s * 3f, 0f), k);

                float flare = sprinting ? -24f : -9f;
                _tailL.localRotation = Quaternion.Slerp(_tailL.localRotation, Quaternion.Euler(flare - s * 7f, 0f, 0f), k);
                _tailR.localRotation = Quaternion.Slerp(_tailR.localRotation, Quaternion.Euler(flare + s * 7f, 0f, 0f), k);
            }
            else
            {
                float breath = Mathf.Sin(elapsed * 1.85f);
                _hipL.localRotation = Quaternion.Slerp(_hipL.localRotation, Quaternion.identity, k);
                _hipR.localRotation = Quaternion.Slerp(_hipR.localRotation, Quaternion.identity, k);
                _kneeL.localRotation = Quaternion.Slerp(_kneeL.localRotation, Quaternion.identity, k);
                _kneeR.localRotation = Quaternion.Slerp(_kneeR.localRotation, Quaternion.identity, k);

                _shL.localRotation = Quaternion.Slerp(_shL.localRotation, Quaternion.Euler(2f, 0f, -4f), k);
                _shR.localRotation = Quaternion.Slerp(_shR.localRotation, Quaternion.Euler(2f, 0f, 4f), k);
                _elbL.localRotation = Quaternion.Slerp(_elbL.localRotation, Quaternion.Euler(-9f, 0f, 0f), k);
                _elbR.localRotation = Quaternion.Slerp(_elbR.localRotation, Quaternion.Euler(-9f, 0f, 0f), k);

                _torso.localRotation = Quaternion.Slerp(_torso.localRotation, Quaternion.identity, k);
                _body.localPosition = Vector3.Lerp(_body.localPosition, new Vector3(0f, breath * 0.012f, 0f), k);
                _head.localRotation = Quaternion.Slerp(_head.localRotation, Quaternion.Euler(0f, Mathf.Sin(elapsed * 0.55f) * 4.5f, 0f), k);
                _tailL.localRotation = Quaternion.Slerp(_tailL.localRotation, Quaternion.Euler(-2f, 0f, 0f), k);
                _tailR.localRotation = Quaternion.Slerp(_tailR.localRotation, Quaternion.Euler(-2f, 0f, 0f), k);
            }
        }
    }
}
