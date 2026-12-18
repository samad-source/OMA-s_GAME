import { supabase } from "./supabase";

export const SPORTS = [
  { id: "basketball", name: "Basketball", short: "BKB", icon: "🏀", description: "Shooting, ball handling, movement and game awareness." },
  { id: "football", name: "Football (Soccer)", short: "SOC", icon: "⚽", description: "Ball control, passing, movement and match performance." },
  { id: "athletics", name: "Athletics", short: "ATH", icon: "🏃", description: "Event-specific movement, technique and performance tracking." },
  { id: "tennis", name: "Tennis", short: "TEN", icon: "🎾", description: "Serving, groundstrokes, movement and match play." },
  { id: "volleyball", name: "Volleyball", short: "VBL", icon: "🏐", description: "Serving, passing, setting, attacking and court movement." },
  { id: "flag_football", name: "Flag Football", short: "FFB", icon: "🏈", description: "Passing, receiving, routes, agility and flag-pull technique." },
  { id: "boxing", name: "Boxing", short: "BOX", icon: "🥊", description: "Footwork, balance, defensive movement and technique review." },
  { id: "karate", name: "Karate", short: "KRT", icon: "🥋", description: "Kihon, kata, balance, coordination and controlled technique." },
];

export async function loadProfile(userId) {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, display_name, primary_sport_id")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;

  const { data: sportProfile, error: sportError } = await supabase
    .from("sport_profiles")
    .select("sport_id, position, experience_level, profile_details")
    .eq("user_id", userId)
    .eq("sport_id", data.primary_sport_id)
    .maybeSingle();
  if (sportError) throw sportError;
  return { ...data, sportProfile };
}

export async function saveOnboarding(userId, { displayName, sportId, position, experience }) {
  const { error: profileError } = await supabase.from("profiles").upsert({
    id: userId,
    display_name: displayName.trim(),
    primary_sport_id: sportId,
    updated_at: new Date().toISOString(),
  }, { onConflict: "id" });
  if (profileError) throw profileError;

  const { error: sportError } = await supabase.from("sport_profiles").upsert({
    user_id: userId,
    sport_id: sportId,
    position: position || null,
    experience_level: experience,
    profile_details: {},
    updated_at: new Date().toISOString(),
  }, { onConflict: "user_id" });
  if (sportError) throw sportError;

  return loadProfile(userId);
}

export async function saveAssessment(userId, sportId, payload) {
  const { data, error } = await supabase.from("assessments").insert({
    user_id: userId,
    sport_id: sportId,
    assessment_type: payload.type,
    results: payload,
  }).select().single();
  if (error) throw error;
  return data;
}

export async function loadAssessments(userId, sportId) {
  const { data, error } = await supabase
    .from("assessments")
    .select("*")
    .eq("user_id", userId)
    .eq("sport_id", sportId)
    .order("created_at", { ascending: false })
    .limit(20);
  if (error) throw error;
  return data || [];
}