// Unofficial laboratory installer. Windows Sandbox only, no elevation or network.
using System;
using System.IO;
using System.Linq;
using System.Diagnostics;
using System.Reflection;
using System.Collections.Generic;
using System.Security.Cryptography;
using System.Web.Script.Serialization;
using System.Windows.Forms;
using Map = System.Collections.Generic.Dictionary<string,object>;

class LabSetup {
    const string Id = "com.cronusfortunam.game-glance-windows";
    const string Theme = "game-glance-minimal";
    const string Root = @"C:\SteamLab\millennium";
    static readonly string[] Names = { "plugin.star", "skin.json", "bigpicture.custom.css", "menu-views.js" };
    static readonly string[] Files = Names.Select((n,i) => Path.Combine(Root,
        i == 0 ? @"plugins\" + Id + ".star" : @"themes\" + Theme + "\\" + n)).ToArray();
    static readonly string Config = Path.Combine(Root, @"config\config.json");
    static readonly string Receipt = Path.Combine(Root, "game-glance-lab.json");
    static readonly JavaScriptSerializer Json = new JavaScriptSerializer();

    static void Check(bool ok, string why) { if (!ok) throw new InvalidOperationException(why); }
    static string Hash(byte[] bytes) {
        using (var h = SHA256.Create()) return BitConverter.ToString(h.ComputeHash(bytes)).Replace("-", "");
    }
    static byte[] Resource(string name) {
        using (var stream = Assembly.GetExecutingAssembly().GetManifestResourceStream(name))
        using (var bytes = new MemoryStream()) { stream.CopyTo(bytes); return bytes.ToArray(); }
    }
    static void Write(string file, byte[] bytes) {
        if (bytes == null) { File.Delete(file); return; }
        string temp = file + "." + Guid.NewGuid().ToString("N");
        try {
            File.WriteAllBytes(temp, bytes);
            if (File.Exists(file)) File.Replace(temp, file, null);
            else File.Move(temp, file);
        } finally { File.Delete(temp); }
    }
    static byte[] Encode(object data) { return System.Text.Encoding.UTF8.GetBytes(Json.Serialize(data)); }
    static void Stopped() {
        foreach (string p in new[]{"steam","steamwebhelper"})
            Check(Process.GetProcessesByName(p).Length == 0, "Exit Steam before continuing.");
    }
    static void Apply(bool undo) {
        Stopped();
        bool installed = File.Exists(Receipt);
        Check(installed || !undo, "No managed installation.");
        string folder = Path.GetDirectoryName(Files[1]);
        var paths = Files.Concat(new[]{Receipt, Config}).ToArray();
        foreach (string file in paths) for (string p = file; p != null; p = Path.GetDirectoryName(p))
            if (Directory.Exists(p) || File.Exists(p))
                Check((File.GetAttributes(p) & FileAttributes.ReparsePoint) == 0, "Linked path: " + p);
        var before = paths.Select(p => File.Exists(p) ? File.ReadAllBytes(p) : null).ToArray();
        var config = Json.Deserialize<Map>(File.ReadAllText(Config));
        var themes = (Map)config["themes"];
        var plugins = (Map)config["plugins"];
        var enabled = ((System.Collections.IEnumerable)plugins["enabledPlugins"]).Cast<string>().ToList();
        string active = (string)themes["activeTheme"];
        if (!undo) {
            Check((bool)themes["allowedStyles"] && (bool)themes["allowedScripts"], "Theme support disabled.");
            Check(enabled.All(x => x == Id || x == "plugins-hub" || x == "core" || x == "millennium"),
                "Unverified plugins active. No changes made.");
            Check(enabled.Contains("plugins-hub") && File.Exists(Path.Combine(Root,@"plugins\plugins-hub.star")),
                "Lab requires Plugins Hub for settings.");
            Check(active == (installed ? Theme : "default"), "Another theme is selected.");
        }
        if (installed) {
            var hashes = Json.Deserialize<string[]>(File.ReadAllText(Receipt));
            Check(hashes.Length == Files.Length && Files.Select((p,i) =>
                before[i] != null && Hash(before[i]) == hashes[i]).All(v => v), "Managed files changed. Review manually.");
        } else Check(!Directory.Exists(folder) && before[0] == null && !enabled.Contains(Id),
            "An unmanaged copy already exists. Nothing overwritten.");

        if (undo) {
            enabled.RemoveAll(x => x == Id);
            if (active == Theme) themes["activeTheme"] = "default";
        } else {
            if (!enabled.Contains(Id)) enabled.Add(Id);
            themes["activeTheme"] = Theme;
        }
        plugins["enabledPlugins"] = enabled;
        var payload = undo ? new byte[Files.Length][] : Names.Select(Resource).ToArray();
        var after = payload.Concat(new byte[][] {
            undo ? null : Encode(payload.Select(Hash).ToArray()), Encode(config) }).ToArray();
        var changed = new Stack<int>();
        Stopped();
        if (!installed) Directory.CreateDirectory(folder);
        try {
            for (int i = 0; i < paths.Length; ++i) {
                Check(before[i] == null ? !File.Exists(paths[i]) :
                    File.ReadAllBytes(paths[i]).SequenceEqual(before[i]), "Concurrent edit. Retry.");
                Write(paths[i], after[i]);
                changed.Push(i);
            }
            if (undo && !Directory.EnumerateFileSystemEntries(folder).Any()) Directory.Delete(folder);
        } catch {
            foreach (int i in changed) Write(paths[i], before[i]);
            if (!installed && !Directory.EnumerateFileSystemEntries(folder).Any()) Directory.Delete(folder);
            throw;
        }
    }

    [STAThread] static int Main(string[] args) {
        bool ui = args.Length == 0;
        try {
            Check(Environment.UserName == "WDAGUtilityAccount" && File.Exists(@"C:\SteamLab\steam.exe"),
                "This build runs only in the Windows Sandbox lab.");
            bool undo = args.SequenceEqual(new[]{"remove"});
            if (ui) {
                var choice = MessageBox.Show("Yes = install or update Game Glance and its theme\nNo = remove both\nCancel = leave Steam unchanged",
                    "Game Glance | Windows Sandbox", MessageBoxButtons.YesNoCancel, MessageBoxIcon.Question, MessageBoxDefaultButton.Button3);
                if (choice == DialogResult.Cancel) return 0;
                undo = choice == DialogResult.No;
            } else Check(undo || args.SequenceEqual(new[]{"install"}), "Expected install or remove.");
            bool owner;
            using (var mutex = new System.Threading.Mutex(true, @"Local\GameGlanceSandboxInstaller", out owner)) {
                Check(owner, "Another installer is running.");
                Apply(undo);
            }
            if (ui) Process.Start(@"C:\SteamLab\steam.exe", "-bigpicture");
            Console.WriteLine(undo ? "Removed" : "Installed");
            return 0;
        } catch(Exception e) {
            if (ui) MessageBox.Show(e.Message, "Game Glance");
            Console.Error.WriteLine(e.Message);
            return 1;
        }
    }
}
