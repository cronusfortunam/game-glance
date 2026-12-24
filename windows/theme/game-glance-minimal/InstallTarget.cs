using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using Microsoft.Win32;

internal static class InstallTarget {
    // Only local, absolute Windows paths. Never accept a UNC or device/drive-relative path.
    static string Normalize(string candidate) {
        if (String.IsNullOrWhiteSpace(candidate)) return null;
        string path = candidate.Trim().Replace('/','\\');
        if (path.Length < 4 || path[1] != ':' || path[2] != '\\' ||
            !Char.IsLetter(path[0]) || path.IndexOf(':',2) >= 0) return null;
        try {
            string full = Path.GetFullPath(path).TrimEnd('\\');
            if (full.Length <= 3) return null;
            return full;
        } catch { return null; }
    }

    static bool IsUnlinked(string path) {
        for (string p=path; p!=null; p=Path.GetDirectoryName(p))
            if ((Directory.Exists(p) || File.Exists(p)) &&
                (File.GetAttributes(p)&FileAttributes.ReparsePoint)!=0) return false;
        return true;
    }

    static bool Valid(string root) {
        if (root==null || !Directory.Exists(root)) return false;
        try {
            string exe=Path.Combine(root,"steam.exe");
            string config=Path.Combine(root,@"millennium\config\config.json");
            string hub=Path.Combine(root,@"millennium\plugins\plugins-hub.star");
            if (!(new[]{exe,config,hub}).All(p=>File.Exists(p)&&IsUnlinked(p))) return false;
            var metadata=FileVersionInfo.GetVersionInfo(exe);
            // Metadata checks identify the expected application, not its signature/trust.
            return String.Equals(metadata.CompanyName,"Valve Corporation",StringComparison.OrdinalIgnoreCase) &&
                String.Equals(metadata.ProductName,"Steam",StringComparison.OrdinalIgnoreCase);
        } catch { return false; }
    }

    internal static string Resolve(string explicitPath,IEnumerable<string> candidates) {
        if (explicitPath!=null) {
            string root=Normalize(explicitPath);
            if (!Valid(root)) throw new InvalidOperationException("The selected directory is not a supported Steam/Millennium installation with Plugins Hub.");
            return root;
        }
        var roots=(candidates??Enumerable.Empty<string>()).Select(Normalize).Where(Valid)
            .Distinct(StringComparer.OrdinalIgnoreCase).ToArray();
        if (roots.Length!=1)
            throw new InvalidOperationException(roots.Length==0
                ? "No compatible Steam/Millennium installation found. Select the Steam folder."
                : "Multiple Steam installations found. Select the folder explicitly.");
        return roots[0];
    }

    static void AddRegistry(List<string> paths,RegistryKey key,string subkey,string name) {
        try {
            using(var sub=key.OpenSubKey(subkey,false)) {
                if(sub!=null) paths.Add(sub.GetValue(name) as string);
            }
        } catch { /* Missing/unavailable registry entry is not an installation. */ }
    }

    internal static IEnumerable<string> Discover() {
        var roots=new List<string>();
        AddRegistry(roots,Registry.CurrentUser,@"Software\Valve\Steam","SteamPath");
        foreach(var view in new[]{RegistryView.Registry32,RegistryView.Registry64}) {
            try {
                using(var machine=RegistryKey.OpenBaseKey(RegistryHive.LocalMachine,view))
                    AddRegistry(roots,machine,@"Software\Valve\Steam","InstallPath");
            } catch { }
        }
        foreach(var folder in new[]{Environment.SpecialFolder.ProgramFilesX86,Environment.SpecialFolder.ProgramFiles}) {
            string basePath=Environment.GetFolderPath(folder);
            if(!String.IsNullOrWhiteSpace(basePath)) roots.Add(Path.Combine(basePath,"Steam"));
        }
        return roots;
    }
}
