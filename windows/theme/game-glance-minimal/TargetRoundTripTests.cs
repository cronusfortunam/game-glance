using System;
using System.IO;
using System.Diagnostics;
using System.Linq;
using System.Web.Script.Serialization;
using System.Collections.Generic;
using Map=System.Collections.Generic.Dictionary<string,object>;

class TargetRoundTripTests {
    static readonly JavaScriptSerializer Json=new JavaScriptSerializer();
    static int checks;
    static void Check(bool value,string label){if(!value)throw new Exception("FAIL: "+label);checks++;Console.WriteLine("PASS: "+label);}
    static int Run(string exe,string command,string root) {using(var p=Process.Start(new ProcessStartInfo(exe,command+" --steam-root \""+root+"\""){UseShellExecute=false,CreateNoWindow=true})){p.WaitForExit();return p.ExitCode;}}
    static Map Read(string config){return Json.Deserialize<Map>(File.ReadAllText(config).TrimStart('\uFEFF'));}
    static bool HasPlugin(Map c,string id){return ((System.Collections.IEnumerable)((Map)c["plugins"])["enabledPlugins"]).Cast<string>().Contains(id);}
    static string Theme(Map c){return (string)((Map)c["themes"])["activeTheme"];}
    static void Config(string path,string active,string[] plugins){
        var c=new Map{{"themes",new Map{{"allowedStyles",true},{"allowedScripts",true},{"activeTheme",active},{"sentinelTheme",42}}},
          {"plugins",new Map{{"enabledPlugins",plugins},{"sentinelPlugin","keep"}}},{"sentinel","must survive"}};
        File.WriteAllText(path,Json.Serialize(c));
    }
    static int Main(string[] args){
        if(Environment.UserName!="WDAGUtilityAccount"||args.Length!=1)return 3;
        string folder=Path.Combine(Path.GetTempPath(),"GameGlanceRoundTrip-"+Guid.NewGuid().ToString("N"));
        string root=Path.Combine(folder,"Steam custom path");
        string m=Path.Combine(root,"millennium");
        string cfg=Path.Combine(m,@"config\config.json");
        string star=Path.Combine(m,@"plugins\com.cronusfortunam.game-glance-windows.star");
        string theme=Path.Combine(m,@"themes\game-glance-minimal");
        string receipt=Path.Combine(m,"game-glance-lab.json");
        string journal=Path.Combine(m,"game-glance.pending");
        var standard=new[]{"plugins-hub"};
        Directory.CreateDirectory(root);
        try{
            Directory.CreateDirectory(Path.Combine(m,"config"));Directory.CreateDirectory(Path.Combine(m,"plugins"));
            File.Copy(@"C:\SteamLab\steam.exe",Path.Combine(root,"steam.exe"));
            File.WriteAllText(Path.Combine(m,@"plugins\plugins-hub.star"),"fixture");
            Config(cfg,"default",standard);
            Check(Run(args[0],"install",root)==0,"install to non-default directory");
            var installed=Read(cfg);
            Check(File.Exists(star)&&File.Exists(Path.Combine(theme,"skin.json"))&&File.Exists(receipt)&&!File.Exists(journal),"managed plugin and theme installed");
            Check(Theme(installed)=="game-glance-minimal"&&HasPlugin(installed,"com.cronusfortunam.game-glance-windows")&&HasPlugin(installed,"plugins-hub"),"configuration updated and existing plugin kept");
            Check((string)installed["sentinel"]=="must survive"&&(string)((Map)installed["plugins"])["sentinelPlugin"]=="keep"&&(int)((Map)installed["themes"])["sentinelTheme"]==42,"unrelated config fields preserved");
            byte[] before=File.ReadAllBytes(star);
            Check(Run(args[0],"install",root)==0&&before.SequenceEqual(File.ReadAllBytes(star)),"repeat install remains identical");
            Check(Run(args[0],"remove",root)==0,"remove succeeds");
            var after=Read(cfg);
            Check(!File.Exists(star)&&!Directory.Exists(theme)&&!File.Exists(receipt)&&!File.Exists(journal)&&Theme(after)=="default"&&HasPlugin(after,"plugins-hub")&&(string)after["sentinel"]=="must survive","removal restores theme and preserves other fields");
            Config(cfg,"default",new[]{"plugins-hub","unverified-plugin"});
            before=File.ReadAllBytes(cfg);
            Check(Run(args[0],"install",root)==1&&before.SequenceEqual(File.ReadAllBytes(cfg))&&!File.Exists(star)&&!File.Exists(journal),"unknown plugins fail closed");
            Config(cfg,"another-theme",standard);
            before=File.ReadAllBytes(cfg);
            Check(Run(args[0],"install",root)==1&&before.SequenceEqual(File.ReadAllBytes(cfg))&&!File.Exists(star)&&!File.Exists(journal),"competing theme fails closed");
            Console.WriteLine("PASS "+checks+" fixture checks");
            return 0;
        }catch(Exception e){Console.Error.WriteLine(e.Message);return 1;}
        finally{Directory.Delete(folder,true);}
    }
}
