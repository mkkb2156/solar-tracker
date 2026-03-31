"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { WashRecord } from "@/lib/types";

export function useRecords() {
  const [records, setRecords] = useState<WashRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRecords = useCallback(async () => {
    const { data, error } = await supabase
      .from("wash_records")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(error.message);
    }
    setRecords(data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  const addRecord = async (
    record: Omit<WashRecord, "id" | "created_at">
  ) => {
    const { error } = await supabase.from("wash_records").insert(record);
    if (error) {
      throw new Error(error.message);
    }
    await fetchRecords();
  };

  const deleteRecord = async (id: string) => {
    const { error } = await supabase
      .from("wash_records")
      .delete()
      .eq("id", id);
    if (error) {
      throw new Error(error.message);
    }
    await fetchRecords();
  };

  return { records, loading, addRecord, deleteRecord };
}
