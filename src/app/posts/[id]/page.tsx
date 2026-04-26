"use client";

import { supabase } from "@/src/lib/supabaseClient";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

export default function EditPost() {
  const { id } = useParams();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  useEffect(() => {
    const fetchPost = async () => {
      const { data } = await supabase
        .from("posts")
        .select("*")
        .eq("id", id)
        .single();
      setTitle(data.title);
      setBody(data.body);
    };

    fetchPost();
  }, []);

  const updatePost = async () => {
    const { error } = await supabase
      .from("posts")
      .update({ title, body })
      .eq("id", id);

    if (error) {
      alert("Error updating");
    } else {
      alert("Updated!");
      window.location.href = "/";
    }
  };

  return (
    <div className="p-10">
      <h1>Edit Post</h1>

      <input value={title} onChange={(e) => setTitle(e.target.value)} />
      <textarea value={body} onChange={(e) => setBody(e.target.value)} />

      <button onClick={updatePost}>Update</button>
    </div>
  );
}
