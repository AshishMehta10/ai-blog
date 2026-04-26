"use client";

import { supabase } from "@/src/lib/supabaseClient";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function Dashboard() {
  const [posts, setPosts] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [role, setRole] = useState<string | null>(null);
  const [commentText, setCommentText] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    setUser({ id: "test-user-id" });
    setRole("admin");
    // const getUser = async () => {
    //   const { data } = await supabase.auth.getSession();
    //   const currentUser = data.session?.user;

    //   if (!currentUser) {
    //     window.location.href = "/login";
    //     return;
    //   }
    //   setUser({ id: "test-user-id" });
    //   setRole("admin");

    //   setUser(currentUser);

    //   const { data: roleData } = await supabase
    //     .from("users")
    //     .select("role")
    //     .eq("id", currentUser.id)
    //     .single();

    //   setRole(roleData?.role || "viewer");
    // };

    // getUser();
    console.log("User and role set for testing");
  }, []);

  const fetchPosts = async () => {
    setLoading(true);

    let query = supabase.from("posts").select("*").range(0, 9);

    if (search) {
      query = query.ilike("title", `%${search}%`);
    }

    const { data } = await query;
    setPosts(data || []);

    setLoading(false);
  };

  useEffect(() => {
    fetchPosts();
  }, [search]);

  const handleLogout = async () => {
    setLoggingOut(true);
    await supabase.auth.signOut();
    window.location.href = "/login";
  };

  const addComment = async (postId: string) => {
    const text = commentText[postId];
    if (!text) return alert("Enter comment");

    await supabase.from("comments").insert({
      post_id: postId,
      user_id: user.id,
      content: text,
    });

    setCommentText({ ...commentText, [postId]: "" });
    alert("Comment added");
  };

  const deletePost = async (post: any) => {
    if (role !== "admin" && post.author_id !== user.id) {
      alert("Not allowed");
      return;
    }

    const confirmDelete = confirm("Delete this post?");
    if (!confirmDelete) return;

    const { error } = await supabase.from("posts").delete().eq("id", post.id);

    if (error) {
      console.error("DELETE ERROR:", error.message);
      alert("Delete failed: " + error.message);
      return;
    }

    alert("Deleted successfully");
    fetchPosts();
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>

        <div className="flex gap-3">
          <Link
            href="/create-post"
            className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-2 rounded-full"
          >
            + Create Post
          </Link>

          <button
            onClick={handleLogout}
            className="bg-red-500 hover:bg-red-600 text-white px-5 py-2 rounded-full"
          >
            Logout
          </button>
        </div>
      </div>

      <input
        placeholder="Search Your Author..."
        className="border p-2 mb-6 w-full md:w-1/3"
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {posts.map((post) => (
          <div key={post.id} className="bg-white p-5 rounded shadow">
            <h2 className="text-xl font-bold">{post.title}</h2>
            <p className="text-gray-600 text-sm">{post.summary}</p>

            {(role === "admin" || post.author_id === user?.id) && (
              <button
                onClick={() => deletePost(post)}
                className="mt-2 text-red-500 text-sm"
              >
                Delete
              </button>
            )}

            <div className="mt-4">
              <input
                placeholder="Write a comment..."
                className="border p-2 w-full mb-2"
                value={commentText[post.id] || ""}
                onChange={(e) =>
                  setCommentText({
                    ...commentText,
                    [post.id]: e.target.value,
                  })
                }
              />

              <button
                onClick={() => addComment(post.id)}
                className="bg-blue-500 text-white px-3 py-1 rounded"
              >
                Comment
              </button>
            </div>

            <Link
              href={`/post/${post.id}`}
              className="text-purple-600 text-sm block mt-3"
            >
              Read More →
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
