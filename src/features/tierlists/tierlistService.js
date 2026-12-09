import { supabase } from '../../services/supabase'

const COLS = 'id_tierlist, nombre_tierlist, descripcion, fecha_creacion, destacada'

export async function listTierLists({ search = '', destacadas = false, limit = 60 } = {}) {
  let q = supabase.from('tierlist').select(`${COLS}, elementos(count)`).order('fecha_creacion', { ascending: false }).limit(limit)
  if (destacadas) q = q.eq('destacada', true)
  const term = search.trim().replace(/[%,]/g, ' ')
  if (term) q = q.ilike('nombre_tierlist', `%${term}%`)
  const { data, error } = await q
  if (error) throw error
  return data.map((t) => ({ ...t, total: t.elementos?.[0]?.count ?? 0 }))
}

export async function getTierList(id) {
  const { data, error } = await supabase
    .from('tierlist')
    .select(`${COLS}, categorias(*), elementos(*, assets(*))`)
    .eq('id_tierlist', id)
    .single()
  if (error) throw error
  data.categorias.sort((a, b) => a.orden_categoria - b.orden_categoria)
  return data
}

export async function deleteTierList(id, clave) {
  const { data, error } = await supabase.rpc('eliminar_tierlist', { p_id: id, p_clave: clave })
  if (error) throw error
  return data === true
}
