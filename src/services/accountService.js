import { supabase } from "./supabase";

const DEFAULT_ACCOUNT_ID = 1;

const UPDATABLE_FIELDS = [
  "name",
  "email",
  "trusted_contacts",
  "check_in_interval",
  "route_preference",
  "discreet_mode_enabled",
];

export async function getAccount() {
  const { data, error } = await supabase
    .from("accounts")
    .select("*")
    .eq("id", DEFAULT_ACCOUNT_ID)
    .single();

  if (error) {
    throw new Error(
      `Unable to load account: ${error.message}`
    );
  }

  return data;
}

export async function updateAccount(updates) {
  if (
    !updates ||
    typeof updates !== "object" ||
    Array.isArray(updates)
  ) {
    throw new Error("Invalid account updates.");
  }

  // Only allow recognized account fields to be updated.
  const safeUpdates = Object.fromEntries(
    Object.entries(updates).filter(([key]) =>
      UPDATABLE_FIELDS.includes(key)
    )
  );

  if (Object.keys(safeUpdates).length === 0) {
    throw new Error("No valid account fields to update.");
  }

  const { data, error } = await supabase
    .from("accounts")
    .update(safeUpdates)
    .eq("id", DEFAULT_ACCOUNT_ID)
    .select()
    .single();

  if (error) {
    throw new Error(
      `Unable to update account: ${error.message}`
    );
  }

  return data;
}