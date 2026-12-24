using System;
using System.IO;
using System.Linq;

class InstallTargetTests {
    static int checks;
    static string fixtureExe;
    static void Check(bool value,string name){if(!value)throw new Exception("FAIL: "+name);checks++;Console.WriteLine("PASS: "+name);}
    static void Reject(Action action,string name){try{action();}catch(InvalidOperationException){Check(true,name);return;}throw new Exception("FAIL: "+name);}
    static string Fixture(string parent,string name,bool complete){
        string root=Path.Combine(parent,name);
        Directory.CreateDirectory(root);
        File.Copy(fixtureExe,Path.Combine(root,"steam.exe"));
        if(complete){
            Directory.CreateDirectory(Path.Combine(root,@"millennium\config"));
            Directory.CreateDirectory(Path.Combine(root,@"millennium\plugins"));
            File.WriteAllText(Path.Combine(root,@"millennium\config\config.json"),"{}");
            File.WriteAllText(Path.Combine(root,@"millennium\plugins\plugins-hub.star"),"fixture");
        }
        return root;
    }
    static int Main(string[] args){
        bool guest=Environment.UserName=="WDAGUtilityAccount"&&args.Length==0;
        if(guest) fixtureExe=@"C:\SteamLab\steam.exe";
        else {
            string runner=Environment.GetEnvironmentVariable("RUNNER_TEMP");
            if(args.Length!=2||args[0]!="--ci-fixture"||Environment.GetEnvironmentVariable("GITHUB_ACTIONS")!="true"||String.IsNullOrWhiteSpace(runner))return 3;
            fixtureExe=Path.GetFullPath(args[1]);
            if(!fixtureExe.StartsWith(Path.GetFullPath(runner).TrimEnd('\\')+"\\",StringComparison.OrdinalIgnoreCase)||!File.Exists(fixtureExe))return 3;
        }
        string folder=Path.Combine(Path.GetTempPath(),"GameGlanceTargetTests-"+Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(folder);
        try{
            string a=Fixture(folder,"Steam custom path",true);
            string b=Fixture(folder,"SecondSteam",true);
            string missing=Fixture(folder,"MissingMillennium",false);
            string bogus=Path.Combine(folder,"Bogus");
            Directory.CreateDirectory(Path.Combine(bogus,@"millennium\config"));
            Directory.CreateDirectory(Path.Combine(bogus,@"millennium\plugins"));
            File.WriteAllText(Path.Combine(bogus,"steam.exe"),"not Steam");
            File.WriteAllText(Path.Combine(bogus,@"millennium\config\config.json"),"{}");
            File.WriteAllText(Path.Combine(bogus,@"millennium\plugins\plugins-hub.star"),"fixture");
            Check(InstallTarget.Resolve(a,new[]{b})==a,"explicit nondefault root wins");
            Check(InstallTarget.Resolve(null,new[]{missing,a,a+"\\"})==a,"deduplicated registered installation");
            Reject(()=>InstallTarget.Resolve(null,new[]{a,b}),"ambiguous discovery fails closed");
            Reject(()=>InstallTarget.Resolve(missing,new[]{a}),"explicit missing Millennium cannot fall back");
            Reject(()=>InstallTarget.Resolve(bogus,new[]{a}),"invalid Steam binary rejected");
            Reject(()=>InstallTarget.Resolve(@"relative\Steam",new[]{a}),"relative path rejected");
            Reject(()=>InstallTarget.Resolve(@"\\server\share\Steam",new[]{a}),"UNC path rejected");
            Reject(()=>InstallTarget.Resolve(null,new string[0]),"no target rejected");
            if(guest)Check(String.Equals(InstallTarget.Resolve(null,InstallTarget.Discover()),@"C:\SteamLab",StringComparison.OrdinalIgnoreCase),"actual guest registry resolves current Steam");
            Console.WriteLine("PASS "+checks+" target checks");
            return 0;
        }catch(Exception e){Console.Error.WriteLine(e.Message);return 1;}
        finally{Directory.Delete(folder,true);}
    }
}
