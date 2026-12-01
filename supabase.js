// 1. Configuración de credenciales de Supabase
var SUPABASE_URL = window.SUPABASE_URL || 'https://fudtngwtdvziowrbamyp.supabase.co';
var SUPABASE_ANON_KEY = window.SUPABASE_ANON_KEY || 'sb_publishable_9Slr_t--WLGY6voRBemjjw_nMIRdISo';

window.SUPABASE_URL = SUPABASE_URL;
window.SUPABASE_ANON_KEY = SUPABASE_ANON_KEY;

// 2. Inicialización segura del cliente global de Supabase
var supabase = window.supabaseClient || window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
window.supabaseClient = supabase;

// 3. Log de verificación
console.log('Cliente de Supabase inicializado correctamente para EduConnect.');

async function probarConexion() {
  const { data, error } = await window.supabaseClient
    .from('roles')
    .select('*');

  if (error) {
    console.error('Error al conectar:', error);
  } else {
    console.log('Roles obtenidos de Supabase:', data);
  }
}