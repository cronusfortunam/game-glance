// Unofficial Windows installer candidate. The default build is Sandbox-only;
// GENERAL_INSTALLER uses an explicitly resolved Steam installation. No elevation or network.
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
    static string SteamRoot, Root, Config, Receipt, Journal;
    static readonly string[] Names = { "plugin.star", "skin.json", "bigpicture.custom.css", "menu-views.js" };
    static string[] Files, Paths;
    static void SetTarget(string root) {
        SteamRoot=root;
        Root=Path.Combine(root,"millennium");
        Files=Names.Select((n,i)=>Path.Combine(Root,i==0?Path.Combine("plugins",Id+".star"):Path.Combine("themes",Theme,n))).ToArray();
        Config=Path.Combine(Root,@"config\config.json");
        Receipt=Path.Combine(Root,"game-glance-lab.json");
        Journal=Path.Combine(Root,"game-glance.pending");
        Paths=Files.Concat(new[]{Receipt,Config}).ToArray();
    }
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
            using (var output = new FileStream(temp, FileMode.CreateNew, FileAccess.Write, FileShare.None)) {
                output.Write(bytes, 0, bytes.Length);
                output.Flush(true);
            }
            if (File.Exists(file)) File.Replace(temp, file, null);
            else File.Move(temp, file);
        } finally { File.Delete(temp); }
    }
    static byte[] Encode(object data) { return System.Text.Encoding.UTF8.GetBytes(Json.Serialize(data)); }
    static void Stopped() {
        foreach (string p in new[]{"steam","steamwebhelper"})
            Check(Process.GetProcessesByName(p).Length == 0, "Exit Steam before continuing.");
    }
    static string Digest(byte[] bytes) { return bytes == null ? "-" : Hash(bytes); }
    static byte[] Read(string path) {
        if (Directory.Exists(path)) throw new IOException("Unexpected directory: " + path);
        return File.Exists(path) ? File.ReadAllBytes(path) : null;
    }
    static void CheckPaths() {
        foreach (string file in Paths.Concat(new[]{Journal}))
            for (string p = file; p != null; p = Path.GetDirectoryName(p))
                if (Directory.Exists(p) || File.Exists(p))
                    Check((File.GetAttributes(p) & FileAttributes.ReparsePoint) == 0, "Linked path: " + p);
    }
    // Only the known six destinations are writable. No paths come from disk.
    // The marker is published before the first mutation and removed at commit.
    static void Begin(byte[][] before, byte[][] after) {
        var data = new List<string>{"GG1"};
        for (int i = 0; i < Paths.Length; i++) {
            data.Add(before[i] == null ? "-" : Convert.ToBase64String(before[i]));
            data.Add(Digest(after[i]));
        }
        byte[] body = System.Text.Encoding.ASCII.GetBytes(String.Join("\n", data));
        Write(Journal, HashToBytes(body).Concat(body).ToArray());
    }
    static byte[] HashToBytes(byte[] body) {
        using (var h = SHA256.Create()) return h.ComputeHash(body);
    }
    static void Recover() {
        Stopped();
        CheckPaths();
        if (!File.Exists(Journal)) return;
        byte[] raw = File.ReadAllBytes(Journal);
        byte[] body = raw.Skip(32).ToArray();
        Check(raw.Take(32).SequenceEqual(HashToBytes(body)), "Damaged recovery data. Stop and review.");
        var data = System.Text.Encoding.ASCII.GetString(body).Split('\n');
        Check(data.Length == 1 + 2 * Paths.Length && data[0] == "GG1", "Unknown recovery data.");
        var old = new byte[Paths.Length][];
        for (int i = 0; i < Paths.Length; i++) {
            string item = data[1+2*i];
            old[i] = item == "-" ? null : Convert.FromBase64String(item);
            string actual = Digest(Read(Paths[i]));
            Check(actual == Digest(old[i]) || actual == data[2+2*i],
                "Changes since interruption. Review before recovery: " + Paths[i]);
        }
        string folder = Path.GetDirectoryName(Files[1]);
        if (old[1] != null) Directory.CreateDirectory(folder);
        for (int i = Paths.Length-1; i >= 0; --i) {
            string actual = Digest(Read(Paths[i]));
            if (actual == Digest(old[i])) continue;
            Check(actual == data[2+2*i], "Concurrent edit during recovery.");
            Write(Paths[i], old[i]);
        }
        if (old[1] == null && Directory.Exists(folder) && !Directory.EnumerateFileSystemEntries(folder).Any())
            Directory.Delete(folder);
        File.Delete(Journal);
    }
    static bool SafeThemeId(string value) {
        return !String.IsNullOrWhiteSpace(value) && value.Length <= 128 && value == value.Trim() &&
            value != "." && value != ".." && !value.EndsWith(".") &&
            value.IndexOfAny(Path.GetInvalidFileNameChars()) < 0 && Path.GetFileName(value) == value;
    }
    static bool ThemeAvailable(string value) {
        if (!SafeThemeId(value)) return false;
        if (value == "default") return true;
        try {
            string skin=Path.Combine(Root,"themes",value,"skin.json");
            if (!File.Exists(skin)) return false;
            for(string path=skin;path!=null;path=Path.GetDirectoryName(path))
                if ((File.GetAttributes(path)&FileAttributes.ReparsePoint)!=0) return false;
            return true;
        } catch { return false; }
    }
    static string[] ReadReceipt(byte[] bytes,out string prior) {
        string text=System.Text.Encoding.UTF8.GetString(bytes).TrimStart('\uFEFF').Trim();
        if(text.StartsWith("[")) { prior="default"; return Json.Deserialize<string[]>(text); }
        var receipt=Json.Deserialize<Map>(text);
        Check(receipt!=null && receipt.ContainsKey("version") && Convert.ToInt32(receipt["version"])==2,
            "Unknown installation receipt. Review manually.");
        prior=receipt.ContainsKey("previousTheme") ? receipt["previousTheme"] as string : null;
        Check(SafeThemeId(prior) && prior!=Theme,"Invalid saved previous theme. Review manually.");
        return ((System.Collections.IEnumerable)receipt["hashes"]).Cast<string>().ToArray();
    }
    static string CurrentTheme() {
        var config=Json.Deserialize<Map>(File.ReadAllText(Config).TrimStart('\uFEFF'));
        return (string)((Map)config["themes"])["activeTheme"];
    }
    static string Apply(bool undo,bool switchTheme,string approvedTheme) {
        Stopped();
        bool installed = File.Exists(Receipt);
        Check(installed || !undo, "No managed installation.");
        string folder = Path.GetDirectoryName(Files[1]);
        var paths = Paths;
        CheckPaths();
        var before = paths.Select(Read).ToArray();
        var config = Json.Deserialize<Map>(System.Text.Encoding.UTF8.GetString(before.Last()).TrimStart('\uFEFF'));
        var themes = (Map)config["themes"];
        var plugins = (Map)config["plugins"];
        var enabled = ((System.Collections.IEnumerable)plugins["enabledPlugins"]).Cast<string>().ToList();
        string active = (string)themes["activeTheme"];
        Check(SafeThemeId(active),"Invalid active theme. No changes made.");
        string previousTheme="default";
        string notice=null;
        if (installed) {
            var hashes=ReadReceipt(before[Files.Length],out previousTheme);
            Check(hashes.Length == Files.Length && Files.Select((p,i) =>
                before[i] != null && Hash(before[i]) == hashes[i]).All(v => v), "Managed files changed. Review manually.");
        } else Check(!Directory.Exists(folder) && before[0] == null && !enabled.Contains(Id),
            "An unmanaged copy already exists. Nothing overwritten.");
        if (!undo) {
            Check((bool)themes["allowedStyles"] && (bool)themes["allowedScripts"], "Theme support disabled.");
            Check(enabled.All(x => x == Id || x == "plugins-hub" || x == "core" || x == "millennium" || x == "css-loader" || x == "NativeGameLinkForSteam" || x == "casita-power-menu"),
                "Unverified plugins active. No changes made.");
            Check(enabled.Contains("plugins-hub") && File.Exists(Path.Combine(Root,@"plugins\plugins-hub.star")),
                "Game Glance requires Plugins Hub for settings.");
            if (active != (installed ? Theme : "default")) {
                Check(switchTheme && (approvedTheme==null || active==approvedTheme),
                    "Another theme is selected. Choose an explicit theme switch to continue.");
                Check(active!=Theme && ThemeAvailable(active),"The current theme is missing or unsafe. No changes made.");
                previousTheme=active;
            }
        }

        if (undo) {
            enabled.RemoveAll(x => x == Id);
            if (active == Theme) {
                if (ThemeAvailable(previousTheme)) themes["activeTheme"] = previousTheme;
                else {
                    themes["activeTheme"] = "default";
                    notice="The previous theme no longer exists. Steam's default theme was selected.";
                }
            }
        } else {
            if (!enabled.Contains(Id)) enabled.Add(Id);
            themes["activeTheme"] = Theme;
        }
        plugins["enabledPlugins"] = enabled;
        var payload = undo ? new byte[Files.Length][] : Names.Select(Resource).ToArray();
        var after = payload.Concat(new byte[][] {
            undo ? null : Encode(new Map{{"version",2},{"previousTheme",previousTheme},{"hashes",payload.Select(Hash).ToArray()}}), Encode(config) }).ToArray();
        Stopped();
        Begin(before, after);
        try {
            if (!installed) Directory.CreateDirectory(folder);
            for (int i = 0; i < paths.Length; ++i) {
                Check(before[i] == null ? !File.Exists(paths[i]) :
                    File.ReadAllBytes(paths[i]).SequenceEqual(before[i]), "Concurrent edit. Retry.");
                Write(paths[i], after[i]);
                Check(Digest(Read(paths[i])) == Digest(after[i]), "Write verification failed.");
            }
            if (undo && !Directory.EnumerateFileSystemEntries(folder).Any()) Directory.Delete(folder);
            File.Delete(Journal);
        } catch {
            Recover();
            throw;
        }
        return notice;
    }

    [STAThread] static int Main(string[] args) {
        bool ui = args.Length == 0;
        bool switchTheme=false;
        string approvedTheme=null;
        try {
#if GENERAL_INSTALLER
            string explicitRoot=null;
            if(!ui) {
                string command=args[0];
                for(int i=1;i<args.Length;i++){
                    if(args[i]=="--steam-root" && explicitRoot==null && i+1<args.Length) explicitRoot=args[++i];
                    else if(args[i]=="--switch-theme" && command=="install" && !switchTheme) switchTheme=true;
                    else throw new InvalidOperationException("Unknown or duplicate setup option.");
                }
                args=new[]{command};
                Check(command=="install"||command=="remove"||command=="recover",
                    "Expected install, remove or recover [--steam-root folder] [--switch-theme (install only)].");
            }
            if(ui){
                try { SetTarget(InstallTarget.Resolve(null,InstallTarget.Discover())); }
                catch(InvalidOperationException) {
                    using(var folders=new FolderBrowserDialog()){
                        folders.Description="Select the Steam installation containing Millennium and Plugins Hub.";
                        folders.ShowNewFolderButton=false;
                        if(folders.ShowDialog()!=DialogResult.OK)return 0;
                        SetTarget(InstallTarget.Resolve(folders.SelectedPath,null));
                    }
                }
            } else SetTarget(InstallTarget.Resolve(explicitRoot,InstallTarget.Discover()));
#else
            Check(Environment.UserName == "WDAGUtilityAccount" && File.Exists(@"C:\SteamLab\steam.exe"),
                "This build runs only in the Windows Sandbox lab.");
            SetTarget(@"C:\SteamLab");
#endif
            bool undo = args.SequenceEqual(new[]{"remove"});
            if (ui) {
#if GENERAL_INSTALLER
                string title = "Game Glance | Windows setup";
#else
                string title = "Game Glance | Windows Sandbox";
#endif
                var choice = MessageBox.Show("Steam folder: "+SteamRoot+"\n\nYes = install or update Game Glance and its theme\nNo = remove both\nCancel = leave Steam unchanged",
                    title, MessageBoxButtons.YesNoCancel, MessageBoxIcon.Question, MessageBoxDefaultButton.Button3);
                if (choice == DialogResult.Cancel) return 0;
                undo = choice == DialogResult.No;
            } else Check(undo || args.SequenceEqual(new[]{"install"}) || args.SequenceEqual(new[]{"recover"}), "Expected install or remove.");
            bool owner;
            using (var mutex = new System.Threading.Mutex(true, @"Local\GameGlanceSandboxInstaller", out owner)) {
                Check(owner, "Another installer is running.");
                bool interrupted = File.Exists(Journal);
                Recover();
                if (interrupted || args.SequenceEqual(new[]{"recover"})) {
                    if (ui) MessageBox.Show("Previous setup rolled back. Run setup again to apply changes.", "Game Glance");
                    return interrupted ? 2 : 0;
                }
                if(ui && !undo) {
                    Stopped(); CheckPaths();
                    string active=CurrentTheme();
                    if(active!=(File.Exists(Receipt)?Theme:"default")) {
                        var confirm=MessageBox.Show("The current Millennium theme is: "+active+
                            "\n\nGame Glance replaces the selected Millennium skin while installed, including its desktop appearance. Its files and settings will be kept and the previous selection restored on removal. Active CSS Loader themes keep priority in Big Picture.\n\nSwitch to Game Glance?",
                            "Game Glance | Theme selection",MessageBoxButtons.YesNo,MessageBoxIcon.Question,MessageBoxDefaultButton.Button2);
                        if(confirm!=DialogResult.Yes)return 0;
                        switchTheme=true;approvedTheme=active;
                    }
                }
                string notice=Apply(undo,switchTheme,approvedTheme);
                if(notice!=null){if(ui)MessageBox.Show(notice,"Game Glance");else Console.WriteLine(notice);}
            }
            if (ui) Process.Start(Path.Combine(SteamRoot,"steam.exe"), "-bigpicture");
            Console.WriteLine(undo ? "Removed" : "Installed");
            return 0;
        } catch(Exception e) {
            if (ui) MessageBox.Show(e.Message, "Game Glance");
            Console.Error.WriteLine(e.Message);
            return 1;
        }
    }
}
