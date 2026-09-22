"use client";

import React, { useState, useMemo } from "react";
import TableCard from "@/components/ui/TableCard";
import ModalConfirm from "@/components/ui/ModalConfirm";

// Dummy Data
const initialArticles = [
  { id: 1, title: "Manfaat Pendonoran Darah untuk Kesehatan", author: "Fadel M", date: "20 Desember 2024", image: "" },
  { id: 2, title: "Hal yang Perlu diperhatikan Setelah Donor Darah", author: "Fadel M", date: "20 Desember 2024", image: "" },
  { id: 3, title: "Mitos seputar Donor Darah", author: "Fadel M", date: "21 Desember 2024", image: "" },
];

export default function ArtikelPage() {
  const [articles, setArticles] = useState(initialArticles);
  const [view, setView] = useState<"list" | "form">("list");
  const [search, setSearch] = useState("");
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  // Form states
  const [newTitle, setNewTitle] = useState("");
  const [newAuthor, setNewAuthor] = useState("");
  const [newContent, setNewContent] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const handleSearch = (val: string) => {
    setSearch(val);
  };

  const filteredArticles = useMemo(() => {
    return articles.filter(article => 
      article.title.toLowerCase().includes(search.toLowerCase()) ||
      article.author.toLowerCase().includes(search.toLowerCase())
    );
  }, [articles, search]);

  const handleDelete = (id: number) => {
    setSelectedId(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (selectedId !== null) {
      setArticles(prev => prev.filter(a => a.id !== selectedId));
    }
    setIsDeleteModalOpen(false);
    setSelectedId(null);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const newArticle = {
      id: Date.now(),
      title: newTitle,
      author: newAuthor,
      date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
      image: imagePreview || "",
    };
    setArticles([newArticle, ...articles]);
    
    // Reset form
    setNewTitle("");
    setNewAuthor("");
    setNewContent("");
    setImagePreview(null);
    setView("list");
  };

  if (view === "form") {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border border-grey-light p-8">
          <h2 className="text-xl font-bold tracking-tight mb-8">
            <span className="text-grey-dark">INPUT POSTINGAN </span>
            <span className="text-primary">ARTIKEL KESEHATAN</span>
          </h2>
          
          <form className="space-y-6" onSubmit={handleSave}>
            {/* Upload Area */}
            <div className="relative border-2 border-dashed border-grey-medium/50 rounded-lg h-40 w-64 overflow-hidden group cursor-pointer hover:bg-grey-light/20 transition-colors">
              <input 
                type="file" 
                accept="image/*"
                onChange={handleImageUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />
              {imagePreview ? (
                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <div className="flex flex-col items-center justify-center h-full">
                  <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-grey-medium mb-2 group-hover:text-primary transition-colors">
                    <rect width="18" height="18" x="3" y="3" rx="2" ry="2"/>
                    <circle cx="9" cy="9" r="2"/>
                    <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>
                  </svg>
                  <span className="text-sm font-medium text-grey-dark group-hover:text-primary transition-colors">Unggah Foto</span>
                </div>
              )}
            </div>

            <input 
              type="text" 
              placeholder="Penulis" 
              required 
              value={newAuthor}
              onChange={(e) => setNewAuthor(e.target.value)}
              className="w-full rounded-md border border-grey-medium/50 py-2.5 px-4 text-sm text-grey-dark outline-none focus:border-primary focus:ring-1 focus:ring-primary" 
            />

            <input 
              type="text" 
              placeholder="Judul" 
              required 
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full rounded-md border border-grey-medium/50 py-2.5 px-4 text-sm text-grey-dark outline-none focus:border-primary focus:ring-1 focus:ring-primary" 
            />
            
            <textarea 
              placeholder="Ketik disini.." 
              required 
              rows={8}
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              className="w-full rounded-md border border-grey-medium/50 py-3 px-4 text-sm text-grey-dark outline-none focus:border-primary focus:ring-1 focus:ring-primary resize-y" 
            ></textarea>

            <div className="mt-8 flex space-x-4">
              <button type="submit" className="rounded bg-primary px-8 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary/90">
                Simpan
              </button>
              <button 
                type="button" 
                onClick={() => setView("list")}
                className="rounded border border-primary px-8 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-secondary"
              >
                Batal
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <>
      <TableCard
        titlePrimary="DAFTAR POSTINGAN"
        titleSecondary="ARTIKEL KESEHATAN"
        onSearch={handleSearch}
        searchPlaceholder="Cari artikel"
        actionButton={
          <button 
            onClick={() => setView("form")}
            className="flex items-center space-x-2 bg-[#00E500] hover:bg-[#00CC00] text-white px-4 py-2 rounded-md font-medium text-sm transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" x2="12" y1="8" y2="16"/>
              <line x1="8" x2="16" y1="12" y2="12"/>
            </svg>
            <span>Tambah Artikel</span>
          </button>
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-4">
          {filteredArticles.length === 0 ? (
            <div className="col-span-full text-center py-10 text-grey-medium">
              Tidak ada artikel ditemukan.
            </div>
          ) : (
            filteredArticles.map((article) => (
              <div key={article.id} className="border border-grey-medium/30 rounded-xl overflow-hidden hover:shadow-md transition-shadow relative group flex flex-col h-full">
                <div className="h-40 bg-grey-light/50 flex items-center justify-center relative overflow-hidden">
                  {article.image ? (
                    <img src={article.image} alt={article.title} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-xl font-bold text-grey-dark opacity-30">Donor.Pdg</span>
                  )}
                  {/* Delete button overlay on hover */}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button 
                      onClick={() => handleDelete(article.id)}
                      className="p-2 bg-primary text-white rounded-full hover:scale-110 transition-transform shadow-lg"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 6h18"/>
                        <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/>
                        <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
                      </svg>
                    </button>
                  </div>
                </div>
                <div className="p-4 flex flex-col flex-grow">
                  <h3 className="font-bold text-sm text-grey-dark mb-4 line-clamp-2 leading-snug flex-grow">{article.title}</h3>
                  <div className="flex justify-between items-center text-[11px] text-grey-medium mt-auto">
                    <span>Oleh: {article.author}</span>
                    <span>{article.date}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </TableCard>

      <ModalConfirm
        isOpen={isDeleteModalOpen}
        title="Anda yakin ingin menghapus?"
        subtitle="Artikel yang dihapus akan hilang selamanya!"
        onConfirm={confirmDelete}
        onCancel={() => setIsDeleteModalOpen(false)}
      />
    </>
  );
}
