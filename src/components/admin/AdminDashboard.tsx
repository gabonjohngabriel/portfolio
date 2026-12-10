import { useState } from "react";
import { CheckCircle2, LogOut, BookOpen } from "lucide-react";
import { PostComposer, type EditablePost } from "./PostComposer";
import { PostManageList, type AdminPostListItem } from "./PostManageList";

interface AdminDashboardProps {
  initialPosts: AdminPostListItem[];
}

export function AdminDashboard({ initialPosts }: AdminDashboardProps) {
  const [posts, setPosts] = useState<AdminPostListItem[]>(initialPosts);
  const [editingPost, setEditingPost] = useState<EditablePost | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const refreshPosts = async () => {
    const res = await fetch("/api/admin/posts");
    if (!res.ok) return;
    const data = (await res.json()) as { posts?: AdminPostListItem[] };
    if (Array.isArray(data.posts)) {
      setPosts(data.posts);
    }
  };

  const handleEdit = async (id: string) => {
    const res = await fetch(`/api/admin/posts/${encodeURIComponent(id)}`);
    if (!res.ok) return;
    const data = (await res.json()) as { post?: EditablePost };
    if (data.post) {
      setEditingPost(data.post);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleToggleStatus = async (post: AdminPostListItem) => {
    const nextStatus = post.status === "published" ? "draft" : "published";
    const res = await fetch(`/api/admin/posts/${encodeURIComponent(post.id)}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      await refreshPosts();
      setNotice(`Moved "${post.title}" to ${nextStatus}.`);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/posts/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      if (editingPost?.id === id) setEditingPost(null);
      await refreshPosts();
      setNotice("Deleted post and cleaned up all associated R2 images.");
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.href = "/admin/login";
  };

  return (
    <div className="site-container max-w-4xl">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-dark)] pb-6">
        <div>
          <span className="font-mono-label text-[var(--accent-primary)]">
            Cloudflare R2 Studio
          </span>
          <h1 className="mt-1 text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--ink-light)]">
            Album Blog Admin
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href="/blog"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[var(--border-dark-strong)] bg-[var(--surface-card)] px-4 text-xs font-medium text-[var(--ink-light)] no-underline hover:border-[var(--accent-primary)]"
          >
            <BookOpen className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>View Live Blog</span>
          </a>

          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[var(--border-dark-strong)] bg-[var(--surface-card)] px-4 text-xs font-medium text-[var(--ink-light-muted)] hover:border-red-400/60 hover:text-red-200"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {notice && (
        <div
          role="status"
          className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/10 px-4 py-3 text-sm text-[var(--ink-light)]"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            {notice}
          </span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-xs text-[var(--ink-light-muted)] hover:text-[var(--ink-light)]"
          >
            Dismiss
          </button>
        </div>
      )}

      <PostComposer
        key={editingPost?.id ?? "new-post"}
        editingPost={editingPost}
        onCancelEdit={() => setEditingPost(null)}
        onSaved={async (msg) => {
          await refreshPosts();
          setNotice(msg);
        }}
      />

      <PostManageList
        posts={posts}
        onEdit={(id) => void handleEdit(id)}
        onToggleStatus={handleToggleStatus}
        onDelete={handleDelete}
      />
    </div>
  );
}
