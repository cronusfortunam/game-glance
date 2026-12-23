import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';

const hashes = {
    "3126832f23": "ff0aa51c21cc1207a6acefde58d76563e327562e62842a8ba79dedaa1f33a843",
    "9302435e81": "aa0fce1a606466b33205085c42abd1a0aada2900d376c142a79ffa6530d2413b",
    "6780060d19": "26803cb830c8faf9b87dbd4826eddb556ce593e5186cf703579c4590b833d17d",
    "f025431ab0": "c75d207ec23656b8f4456bfc2288ffa890a9f19823a853ef0d6bcab39d39fffa",
    "1fa4b8f2ff": "71ebc02aa610def6166eb44839867b1609054d0db96d0b1704ee1a6e1ca0a100",
    "5ad53110ba": "507db07fded9662e992e7329aa06e4a1ae1a8d2f7c2b4ac98c5ee01831460e43"
};
export function verify(root) {
    const html = readFileSync(join(root,'index.html'),'utf8');
    assert.ok(html.includes('CLSTAMP="11362878"'), 'Unsupported Steam UI stamp');
    const chunks = {};
    for (const [id,digest] of Object.entries(hashes)) {
        const bytes = readFileSync(join(root,'chunk~'+id+'.js'));
        assert.equal(createHash('sha256').update(bytes).digest('hex'),digest,'Changed module '+id);
        chunks[id] = bytes.toString('utf8');
    }
    return chunks;
}
