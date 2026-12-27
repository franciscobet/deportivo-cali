using System;
using System.Collections.Generic;
using UnityEngine;

namespace VerdeYPlomo
{
    [Serializable]
    public struct Vec3Data
    {
        public float x;
        public float y;
        public float z;

        public Vector3 ToVector3() => new Vector3(x, y, z);
    }

    [Serializable]
    public struct ColorData
    {
        public float r;
        public float g;
        public float b;
        public float a;

        public Color ToColor() => new Color(r, g, b, a <= 0f ? 1f : a);
    }

    [Serializable]
    public class CutsceneData
    {
        public string tone;
        public string stamp;
        public string subtitle;
        public Vec3Data camFrom;
        public Vec3Data camTo;
        public Vec3Data targetFrom;
        public Vec3Data targetTo;
        public float fovFrom = 52f;
        public float fovTo = 40f;
        public float dur = 4.0f;
    }

    [Serializable]
    public class ChoiceData
    {
        public string text;
        public int dinero;
        public int prestigio;
        public int sospecha;
        public int aficion;
        public string[] setFlags;
        public string condition;
        public string next;
        public CutsceneData cine;
    }

    [Serializable]
    public class StoryNodeData
    {
        public string id;
        public string year;
        public string chapter;
        public string place;
        public string title;
        public string[] text;
        public ChoiceData[] choices;
    }

    [Serializable]
    public class EndingData
    {
        public string id;
        public string place;
        public string kicker;
        public string title;
        public string text;
        public CutsceneData cine;
    }

    [Serializable]
    public class StoryDatabase
    {
        public string version;
        public string startNode;
        public int startDinero = 35;
        public int startPrestigio = 30;
        public int startSospecha = 5;
        public int startAficion = 55;
        public StoryNodeData[] nodes;
        public EndingData[] endings;
    }

    [Serializable]
    public class CamPresetData
    {
        public string label;
        public Vec3Data pos;
        public Vec3Data target;
    }

    [Serializable]
    public class AccentLightData
    {
        public ColorData color;
        public float intensity;
        public float range;
        public Vec3Data pos;
        public string strobe;
    }

    [Serializable]
    public class PlaceData
    {
        public string key;
        public string name;
        public string sceneName;
        public string fbxFile;
        public Vec3Data spawnPos;
        public Vec3Data spawnLookAt;
        public float minX;
        public float maxX;
        public float minZ;
        public float maxZ;
        public float groundY;
        public Vec3Data aerialPos;
        public Vec3Data aerialTarget;
        public CamPresetData[] cams;
        public ColorData skyTop;
        public ColorData skyHorizon;
        public ColorData fogColor;
        public float fogDensity;
        public ColorData keyColor;
        public float keyIntensity;
        public Vec3Data keyPos;
        public ColorData rimColor;
        public float rimIntensity;
        public string weather;
        public bool policeStrobe;
        public bool searchlight;
        public AccentLightData[] accents;
        public float gradeSat;
        public float gradeContrast;
        public float gradeHalation;
    }

    [Serializable]
    public class PlacesDatabase
    {
        public PlaceData[] places;
    }

    [Serializable]
    public class DecisionRecord
    {
        public string year;
        public string title;
        public string choice;
    }

    [Serializable]
    public class SaveStateData
    {
        public string node = "start";
        public int dinero = 35;
        public int prestigio = 30;
        public int sospecha = 5;
        public int aficion = 55;
        public List<string> flags = new List<string>();
        public List<DecisionRecord> path = new List<DecisionRecord>();

        public bool HasFlag(string f) => flags != null && flags.Contains(f);

        public void AddFlag(string f)
        {
            if (flags == null) flags = new List<string>();
            if (!string.IsNullOrEmpty(f) && !flags.Contains(f)) flags.Add(f);
        }
    }
}
