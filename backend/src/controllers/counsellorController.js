import { createUserScopedClient } from "../config/supabase.js"

export async function listCounsellors(req, res, next) {
  try {
    const supabase = createUserScopedClient(req.accessToken)
    const [{ data: typedCounsellors, error: typedError }, { data: counsellorProfileRows }] = await Promise.all([
      supabase
        .from("profiles")
        .select("*, counsellor_profiles(*)")
        .eq("user_type", "counsellor")
        .order("created_at", { ascending: false }),
      supabase.from("counsellor_profiles").select("id"),
    ])

    if (typedError) throw typedError

    const profileIds = (counsellorProfileRows || []).map((row) => row.id)
    const missingIds = profileIds.filter(
      (id) => !(typedCounsellors || []).some((counsellor) => counsellor.id === id)
    )

    let additionalCounsellors = []
    if (missingIds.length > 0) {
      const { data } = await supabase
        .from("profiles")
        .select("*, counsellor_profiles(*)")
        .in("id", missingIds)
      additionalCounsellors = data || []
    }

    res.json({ counsellors: [...(typedCounsellors || []), ...additionalCounsellors] })
  } catch (err) {
    next(err)
  }
}

export async function getCounsellorById(req, res, next) {
  try {
    const { id } = req.params
    const supabase = createUserScopedClient(req.accessToken)

    const { data: counsellor, error } = await supabase
      .from("profiles")
      .select("*, counsellor_profiles(*)")
      .eq("id", id)
      .eq("user_type", "counsellor")
      .single()

    if (error || !counsellor) {
      return res.status(404).json({ error: "Counsellor not found." })
    }

    const { data: reviews } = await supabase
      .from("counsellor_reviews")
      .select("*, profiles!counsellor_reviews_patient_id_fkey(full_name)")
      .eq("counsellor_id", id)
      .order("created_at", { ascending: false })

    res.json({
      counsellor,
      reviews: reviews || [],
    })
  } catch (err) {
    next(err)
  }
}

export async function getConsultationRequestById(req, res, next) {
  try {
    const { id } = req.params
    const supabase = createUserScopedClient(req.accessToken)

    const { data: request, error } = await supabase
      .from("consultation_requests")
      .select("*, profiles!consultation_requests_patient_id_fkey(full_name, email)")
      .eq("id", id)
      .single()

    if (error || !request) {
      return res.status(404).json({ error: "Consultation request not found." })
    }

    res.json({ request })
  } catch (err) {
    next(err)
  }
}

