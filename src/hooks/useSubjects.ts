import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

let subjectsCache: string[] | null = null;
let subjectsInFlight: Promise<string[]> | null = null;

async function fetchSubjects() {
  const { data, error } = await supabase.from("subjects").select("name").order("name");
  if (error) return [];
  const names = (data ?? []).map((row) => row.name);
  subjectsCache = names;
  return names;
}

function loadSubjects(): Promise<string[]> {
  if (subjectsCache) return Promise.resolve(subjectsCache);
  if (!subjectsInFlight) {
    const request = fetchSubjects().finally(() => {
      if (subjectsInFlight === request) subjectsInFlight = null;
    });
    subjectsInFlight = request;
  }
  return subjectsInFlight;
}

export function prefetchSubjects() {
  void loadSubjects();
}

export function useSubjects() {
  const [subjects, setSubjects] = useState<string[]>(() => subjectsCache ?? []);
  useEffect(() => {
    let active = true;
    void loadSubjects().then((list) => {
      if (active) setSubjects(list);
    });
    return () => {
      active = false;
    };
  }, []);
  return subjects;
}
