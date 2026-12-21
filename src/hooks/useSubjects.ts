import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export function useSubjects() {
  const [subjects, setSubjects] = useState<string[]>([]);
  useEffect(() => {
    void supabase
      .from("subjects")
      .select("name")
      .order("name")
      .then(({ data }) => setSubjects((data ?? []).map((row) => row.name)));
  }, []);
  return subjects;
}
