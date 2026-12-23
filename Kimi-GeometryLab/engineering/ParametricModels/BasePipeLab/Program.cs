using System.Numerics;
using Leap71.ShapeKernel;
using PicoGK;

const float voxelSize = 0.5f;
const float spacing = 1.0f;

const float helixRadius = 20f;
const float axialLength = 100f;
const int turns = 5;
const int pathSamples = 1000;

const float innerRadius = 1.5f;
const float outerRadius = 2.5f;

const int polarSteps = 72;
const int radialSteps = 5;
const int lengthSteps = 200;

string outputDirectory = Path.Combine(
    Directory.GetCurrentDirectory(),
    "Kimi-GeometryLab",
    "engineering",
    "ParametricModels",
    "BasePipeLab",
    "Results");

Directory.CreateDirectory(outputDirectory);

Console.WriteLine("Kimi GeometryLab - BasePipeLab");
Console.WriteLine("BasePipe helical frame comparison");
Console.WriteLine();

var points = GenerateHelix(
    helixRadius,
    axialLength,
    turns,
    pathSamples);

Console.WriteLine($"Path points: {points.Count}");
Console.WriteLine($"Helix radius: {helixRadius} mm");
Console.WriteLine($"Axial length: {axialLength} mm");
Console.WriteLine($"Turns: {turns}");
Console.WriteLine($"Pipe inner radius: {innerRadius} mm");
Console.WriteLine($"Pipe outer radius: {outerRadius} mm");
Console.WriteLine();

var library = new Library(voxelSize);
bool registered = false;

try
{
    Library.RegisterGlobalLibrary(library);
    registered = true;

    var cylindricalFrames = new Frames(
        points,
        Frames.EFrameType.CYLINDRICAL,
        spacing);

    BuildAndExport(
        "CYLINDRICAL",
        cylindricalFrames,
        outputDirectory);

    var minRotationFrames = new Frames(
        points,
        Frames.EFrameType.MIN_ROTATION,
        spacing);

    BuildAndExport(
        "MIN_ROTATION",
        minRotationFrames,
        outputDirectory);

    var targetXFrames = new Frames(
        points,
        Vector3.UnitZ,
        spacing);

    BuildAndExport(
        "TARGET_X",
        targetXFrames,
        outputDirectory);
}
finally
{
    if (registered)
        Library.UnregisterGlobalLibrary();

    library.Dispose();
}

Console.WriteLine("BasePipeLab completed.");

static List<Vector3> GenerateHelix(
    float radius,
    float axialLength,
    int turns,
    int samples)
{
    var points = new List<Vector3>(samples);

    for (int i = 0; i < samples; i++)
    {
        float t = (float)i / (samples - 1);
        float phi = turns * 2f * MathF.PI * t;
        float z = axialLength * t;

        points.Add(new Vector3(
            radius * MathF.Cos(phi),
            radius * MathF.Sin(phi),
            z));
    }

    return points;
}

void BuildAndExport(
    string name,
    Frames frames,
    string outputDirectory)
{
    Console.WriteLine($"===== {name} =====");

    var pipe = new BasePipe(
        frames,
        innerRadius,
        outerRadius);

    pipe.SetPolarSteps(polarSteps);
    pipe.SetRadialSteps(radialSteps);
    pipe.SetLengthSteps(lengthSteps);

    Mesh? mesh = null;

    try
    {
        mesh = pipe.mshConstruct();

        int triangleCount = mesh.nTriangleCount();

        string fileName = $"basepipe-{name.ToLowerInvariant()}.stl";
        string stlPath = Path.Combine(outputDirectory, fileName);

        mesh.SaveToStlFile(stlPath);

        var fileInfo = new FileInfo(stlPath);

        if (!fileInfo.Exists || fileInfo.Length == 0)
            throw new IOException($"STL export failed: {stlPath}");

        Console.WriteLine($"Triangles: {triangleCount}");
        Console.WriteLine($"STL size: {fileInfo.Length} bytes");
        Console.WriteLine($"STL path: {stlPath}");
    }
    finally
    {
        mesh?.Dispose();
    }

    Console.WriteLine();
}
