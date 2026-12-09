import { supabase } from '../../services/supabase'

async function uploadAsset(file) {
  const ext = file.name.split('.').pop()?.toLowerCase() || 'png'
  const path = `${crypto.randomUUID()}.${ext}`
  const { error } = await supabase.storage.from('assets').upload(path, file, { contentType: file.type })
  if (error) throw error
  const { data: pub } = supabase.storage.from('assets').getPublicUrl(path)
  const { data, error: e2 } = await supabase.from('assets')
    .insert({ nombre_archivo: file.name, url_archivo: pub.publicUrl, tamano_archivo: file.size }).select().single()
  if (e2) throw e2
  return data.id_asset
}

/** items: [{ texto?, file? }] – cada elemento es texto o imagen. */
export async function createElements(idTierlist, items) {
  const rows = []
  for (const it of items) {
    const id_asset = it.file ? await uploadAsset(it.file) : null
    rows.push({ id_tierlist: idTierlist, id_categoria: null, nombre_archivo: it.file ? it.texto || it.file.name : it.texto, id_asset })
  }
  const { error } = await supabase.from('elementos').insert(rows)
  if (error) throw error
}
