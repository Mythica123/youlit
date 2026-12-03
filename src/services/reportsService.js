import { supabase } from "./supabase";

const DEFAULT_ACCOUNT_ID = 1;

export async function getReports() {
  const { data, error } = await supabase
    .from("community_reports")
    .select("*")
    .order("created_at", { ascending: false })
    .order("id", { ascending: false });

  if (error) {
    throw new Error(
      `Unable to load community reports: ${error.message}`
    );
  }

  return data;
}

export async function createReport(report) {
  if (!report || typeof report !== "object") {
    throw new Error("Invalid report.");
  }

  const locationName = report.location_name?.trim();
  const category = report.category?.trim();
  const description = report.description?.trim();

  if (!locationName || !category || !description) {
    throw new Error(
      "Location, category, and description are required."
    );
  }

  const newReport = {
    account_id: DEFAULT_ACCOUNT_ID,
    location_name: locationName,
    latitude: report.latitude ?? null,
    longitude: report.longitude ?? null,
    category,
    description,
  };

  const { data, error } = await supabase
    .from("community_reports")
    .insert(newReport)
    .select()
    .single();

  if (error) {
    throw new Error(
      `Unable to submit report: ${error.message}`
    );
  }

  return data;
}