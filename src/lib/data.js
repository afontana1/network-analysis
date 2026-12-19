export const asset=(path)=>`${import.meta.env.BASE_URL}${path}`
async function get(path,signal){const result=await fetch(asset(path),{signal});if(!result.ok)throw new Error(`Could not load ${path}: HTTP ${result.status}`);return result.json()}
export async function loadAtlas(signal){
 const [data,layouts,structuralSets]=await Promise.all([get('data/atlas.json',signal),get('data/layouts.json',signal),get('data/structural-sets.json',signal)])
 return {data,layouts,structuralSets}
}
