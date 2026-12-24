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
        bool guest=Environment.UserName=="WDAGUtilityAccount"&&args.Length==1;
        string fixtureExe=@"C:\SteamLab\steam.exe";
        if(!guest){
            string runner=Environment.GetEnvironmentVariable("RUNNER_TEMP");
            if(args.Length!=3||args[1]!="--ci-fixture"||Environment.GetEnvironmentVariable("GITHUB_ACTIONS")!="true"||String.IsNullOrWhiteSpace(runner))return 3;
            fixtureExe=Path.GetFullPath(args[2]);
            if(!fixtureExe.StartsWith(Path.GetFullPath(runner).TrimEnd('\\')+"\\",StringComparison.OrdinalIgnoreCase)||!File.Exists(fixtureExe))return 3;
        }
        string folder=Path.Combine(Path.GetTempPath(),"GameGlanceRoundTrip-"+Guid.NewGuid().ToString("N"));
        string root=Path.Combine(folder,"Steam custom path");
        string m=Path.Combine(root,"millennium");
        string cfg=Path.Combine(m,@"config\config.json");
        string star=Path.Combine(m,@"plugins\com.cronusfortunam.game-glance-windows.star");
        string theme=Path.Combine(m,@"themes\game-glance-minimal");
        string receipt=Path.Combine(m,"game-glance-lab.json");
        string journal=Path.Combine(m,"game-glance.pending");
        var standard=new[]{"plugins-hub","css-loader","NativeGameLinkForSteam","casita-power-menu"};
        Directory.CreateDirectory(root);
        try{
            Directory.CreateDirectory(Path.Combine(m,"config"));Directory.CreateDirectory(Path.Combine(m,"plugins"));
            File.Copy(fixtureExe,Path.Combine(root,"steam.exe"));
            File.WriteAllText(Path.Combine(m,@"plugins\plugins-hub.star"),"fixture");
            Config(cfg,"default",standard);
            Check(Run(args[0],"install",root)==0,"install to non-default directory");
            var installed=Read(cfg);
            Check(File.Exists(star)&&File.Exists(Path.Combine(theme,"skin.json"))&&File.Exists(receipt)&&!File.Exists(journal),"managed plugin and theme installed");
            Check(Theme(installed)=="game-glance-minimal"&&HasPlugin(installed,"com.cronusfortunam.game-glance-windows")&&standard.All(x=>HasPlugin(installed,x)),"configuration updated and every compatible plugin kept");
            Check((string)installed["sentinel"]=="must survive"&&(string)((Map)installed["plugins"])["sentinelPlugin"]=="keep"&&(int)((Map)installed["themes"])["sentinelTheme"]==42,"unrelated config fields preserved");
            byte[] before=File.ReadAllBytes(star);
            Check(Run(args[0],"install",root)==0&&before.SequenceEqual(File.ReadAllBytes(star)),"repeat install remains identical");
            Check(Run(args[0],"remove",root)==0,"remove succeeds");
            var after=Read(cfg);
            Check(!File.Exists(star)&&!Directory.Exists(theme)&&!File.Exists(receipt)&&!File.Exists(journal)&&Theme(after)=="default"&&standard.All(x=>HasPlugin(after,x))&&(string)after["sentinel"]=="must survive","removal restores theme and preserves every compatible plugin and other fields");
            Config(cfg,"default",new[]{"plugins-hub","unverified-plugin"});
            before=File.ReadAllBytes(cfg);
            Check(Run(args[0],"install",root)==1&&before.SequenceEqual(File.ReadAllBytes(cfg))&&!File.Exists(star)&&!File.Exists(journal),"unknown plugins fail closed");
            Config(cfg,"another-theme",standard);
            before=File.ReadAllBytes(cfg);
            Check(Run(args[0],"install",root)==1&&before.SequenceEqual(File.ReadAllBytes(cfg))&&!File.Exists(star)&&!File.Exists(journal),"competing theme fails closed");
            string other=Path.Combine(m,@"themes\another-theme");
            Directory.CreateDirectory(other);
            string otherSkin=Path.Combine(other,"skin.json");
            File.WriteAllText(otherSkin,"{\"name\":\"Previous theme\"}");
            byte[] skinBefore=File.ReadAllBytes(otherSkin);
            Check(Run(args[0],"install --switch-theme",root)==0,"explicit switch from existing theme");
            Check(Theme(Read(cfg))=="game-glance-minimal"&&skinBefore.SequenceEqual(File.ReadAllBytes(otherSkin)),"existing skin files untouched");
            Check(Run(args[0],"install",root)==0,"managed update retains previous theme");
            Check(Run(args[0],"remove",root)==0&&Theme(Read(cfg))=="another-theme"&&skinBefore.SequenceEqual(File.ReadAllBytes(otherSkin)),"remove restores previous selected theme");
            Check(Run(args[0],"install --switch-theme",root)==0,"explicit switch again");
            Config(cfg,"default",standard.Concat(new[]{"com.cronusfortunam.game-glance-windows"}).ToArray());
            Check(Run(args[0],"remove",root)==0&&Theme(Read(cfg))=="default","remove preserves a theme chosen after installation");
            Config(cfg,"another-theme",standard);
            Check(Run(args[0],"install --switch-theme",root)==0,"explicit switch for missing previous theme case");
            Directory.Move(other,other+"-moved");
            Check(Run(args[0],"remove",root)==0&&Theme(Read(cfg))=="default","missing previous theme safely returns to default");
            Config(cfg,"another-theme",standard);
            before=File.ReadAllBytes(cfg);
            Check(Run(args[0],"install --switch-theme",root)==1&&before.SequenceEqual(File.ReadAllBytes(cfg)),"missing selected theme rejected without changes");
            Config(cfg,"..",standard);
            before=File.ReadAllBytes(cfg);
            Check(Run(args[0],"install --switch-theme",root)==1&&before.SequenceEqual(File.ReadAllBytes(cfg)),"invalid theme ID rejected without changes");
            Config(cfg,"default",standard);
            Check(Run(args[0],"install",root)==0,"legacy receipt fixture install");
            var versioned=Json.Deserialize<Map>(File.ReadAllText(receipt));
            File.WriteAllText(receipt,Json.Serialize(versioned["hashes"]));
            Check(Run(args[0],"remove",root)==0&&Theme(Read(cfg))=="default","legacy array receipt migrates to default");
            Console.WriteLine("PASS "+checks+" fixture checks");
            return 0;
        }catch(Exception e){Console.Error.WriteLine(e.Message);return 1;}
        finally{Directory.Delete(folder,true);}
    }
}
