// CI-only metadata fixture. It is never executed or included in release artifacts.
using System.Reflection;
[assembly: AssemblyCompany("Valve Corporation")]
[assembly: AssemblyProduct("Steam")]
[assembly: AssemblyTitle("Game Glance local installer contract test fixture")]
class FixtureSteam { static int Main() { return 9; } }
