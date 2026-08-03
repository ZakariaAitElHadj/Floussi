import { serve } from "std/server";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL || "";
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

if (!supabaseUrl || !supabaseServiceRoleKey) {
  throw new Error("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be provided");
}

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

serve(async () => {
  const today = new Date();
  const dayOfMonth = today.getUTCDate();
  const expenseDate = today.toISOString().slice(0, 10);

  const { data: recurringItems, error } = await supabase
    .from("recurring_expenses")
    .select("*")
    .eq("active", true)
    .eq("day_of_month", dayOfMonth);

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }

  const expensesToInsert = (recurringItems ?? []).map((item) => ({
    user_id: item.user_id,
    category_id: item.category_id,
    recurring_expense_id: item.id,
    name: item.name,
    amount: item.amount,
    expense_date: expenseDate,
  }));

  if (expensesToInsert.length === 0) {
    return new Response(JSON.stringify({ inserted: 0 }), { status: 200 });
  }

  const { error: insertError, data: inserted } = await supabase
    .from("expenses")
    .upsert(expensesToInsert, {
      onConflict: "recurring_expense_id,expense_date",
      ignoreDuplicates: true,
    });

  if (insertError) {
    return new Response(JSON.stringify({ error: insertError.message }), { status: 500 });
  }

  return new Response(JSON.stringify({ inserted: expensesToInsert.length }), { status: 200 });
});
