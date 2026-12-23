// Create a disposable session with one input folder and one empty result folder.
// Never map the installed Steam library, personal profile or local application data.
import {mkdirSync, mkdtempSync, writeFileSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';

const escape = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export function workspace(base=tmpdir()) {
    const dir=mkdtempSync(join(base,'GameGlance-'));
    const input=join(dir,'input'), results=join(dir,'results');
    mkdirSync(input);
    mkdirSync(results);
    const mapping=(folder,guest,ro)=>'<MappedFolder><HostFolder>'+escape(folder)+
        '</HostFolder><SandboxFolder>C:\\'+guest+'</SandboxFolder><ReadOnly>'+ro+'</ReadOnly></MappedFolder>';
    const config='<Configuration>\n<ClipboardRedirection>Disable</ClipboardRedirection>\n'+
        '<AudioInput>Disable</AudioInput>\n<VideoInput>Disable</VideoInput>\n'+
        '<MappedFolders>'+mapping(input,'Lab',true)+mapping(results,'Results',false)+'</MappedFolders>\n'+
        '<LogonCommand><Command>powershell.exe -NoProfile -NonInteractive -File C:\\Lab\\baseline.ps1</Command></LogonCommand>\n</Configuration>\n';
    const guest=readFileSync(new URL('./baseline.ps1',import.meta.url),'utf8');
    writeFileSync(join(input,'baseline.ps1'),guest);
    const file=join(dir,'BigPicture.wsb');
    writeFileSync(file,config);
    return {dir,input,results,file};
}
if(process.argv[1]===fileURLToPath(import.meta.url)) console.log(JSON.stringify(workspace()));
