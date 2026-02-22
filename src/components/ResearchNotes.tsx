'use client';

import React, { useState, useEffect } from 'react';
import { PenTool, Trash2, Save, Plus, FileText, Calendar, Clock } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: any[]) {
  return twMerge(clsx(inputs));
}

export interface Note {
  id: string;
  relatedCode?: string; // Optional: bind to stock/sector
  relatedName?: string;
  title: string;
  content: string;
  updatedAt: string;
}

interface ResearchNotesProps {
  relatedCode?: string;
  relatedName?: string;
}

export function ResearchNotes({ relatedCode, relatedName }: ResearchNotesProps) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [currentNote, setCurrentNote] = useState<Partial<Note>>({});

  // Load notes
  useEffect(() => {
    const saved = localStorage.getItem('research_notes');
    if (saved) {
      setNotes(JSON.parse(saved));
    }
  }, []);

  // Save notes
  const saveNotesToStorage = (newNotes: Note[]) => {
    setNotes(newNotes);
    localStorage.setItem('research_notes', JSON.stringify(newNotes));
  };

  const handleSave = () => {
    if (!currentNote.title || !currentNote.content) return;

    const note: Note = {
      id: currentNote.id || Date.now().toString(),
      relatedCode: relatedCode || currentNote.relatedCode,
      relatedName: relatedName || currentNote.relatedName,
      title: currentNote.title,
      content: currentNote.content,
      updatedAt: new Date().toLocaleString()
    };

    let newNotes;
    if (currentNote.id) {
      newNotes = notes.map(n => n.id === note.id ? note : n);
    } else {
      newNotes = [note, ...notes];
    }
    
    saveNotesToStorage(newNotes);
    setIsEditing(false);
    setCurrentNote({});
  };

  const handleDelete = (id: string) => {
    const newNotes = notes.filter(n => n.id !== id);
    saveNotesToStorage(newNotes);
  };

  const handleEdit = (note: Note) => {
    setCurrentNote(note);
    setIsEditing(true);
  };

  // Filter notes if relatedCode is provided
  const displayNotes = relatedCode 
    ? notes.filter(n => n.relatedCode === relatedCode)
    : notes;

  return (
    <div className="bg-[#1E293B] rounded-xl shadow-sm border border-gray-700 p-5 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-gray-100 flex items-center gap-2">
          <PenTool className="w-5 h-5 text-[#D4AF37]" />
          投研笔记
        </h3>
        {!isEditing && (
          <button 
            onClick={() => {
                setCurrentNote({});
                setIsEditing(true);
            }}
            className="p-1.5 hover:bg-gray-800 rounded-lg text-gray-400 hover:text-[#D4AF37] transition-colors" 
            title="新建笔记"
          >
            <Plus className="w-4 h-4" />
          </button>
        )}
      </div>

      {isEditing ? (
        <div className="flex-1 flex flex-col gap-3 animate-in fade-in duration-200">
            <input 
                type="text" 
                value={currentNote.title || ''}
                onChange={e => setCurrentNote({...currentNote, title: e.target.value})}
                placeholder="笔记标题"
                className="w-full bg-gray-800/50 border border-gray-600 rounded-lg p-3 text-gray-200 focus:border-[#D4AF37] outline-none font-bold"
            />
            <textarea 
                value={currentNote.content || ''}
                onChange={e => setCurrentNote({...currentNote, content: e.target.value})}
                placeholder="记录你的分析逻辑..."
                className="w-full flex-1 bg-gray-800/50 border border-gray-600 rounded-lg p-3 text-gray-300 focus:border-[#D4AF37] outline-none resize-none text-sm leading-relaxed"
            />
            <div className="flex gap-2 justify-end">
                <button 
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-2 text-sm text-gray-400 hover:text-white"
                >
                    取消
                </button>
                <button 
                    onClick={handleSave}
                    className="px-4 py-2 bg-[#D4AF37] text-[#1E293B] rounded-lg text-sm font-bold hover:bg-[#b8962e] flex items-center gap-2"
                >
                    <Save className="w-4 h-4" /> 保存
                </button>
            </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3 pr-1">
            {displayNotes.length === 0 ? (
                <div className="text-center py-12 text-gray-500 text-sm flex flex-col items-center gap-2">
                    <div className="p-3 bg-gray-800 rounded-full">
                        <FileText className="w-6 h-6 text-gray-600" />
                    </div>
                    暂无笔记，记录第一笔灵感吧
                </div>
            ) : (
                displayNotes.map(note => (
                    <div key={note.id} className="bg-gray-800/30 border border-gray-700/50 rounded-lg p-3 hover:border-[#D4AF37]/30 transition-all group">
                        <div className="flex justify-between items-start mb-2">
                            <h4 className="font-bold text-gray-200 text-sm line-clamp-1">{note.title}</h4>
                            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => handleEdit(note)} className="text-gray-400 hover:text-[#D4AF37]">
                                    <PenTool className="w-3.5 h-3.5" />
                                </button>
                                <button onClick={() => handleDelete(note.id)} className="text-gray-400 hover:text-red-500">
                                    <Trash2 className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>
                        <p className="text-xs text-gray-400 line-clamp-2 mb-2 leading-relaxed">
                            {note.content}
                        </p>
                        <div className="flex items-center justify-between text-[10px] text-gray-500">
                            <div className="flex items-center gap-1">
                                <Clock className="w-3 h-3" /> {note.updatedAt}
                            </div>
                            {(!relatedCode && note.relatedName) && (
                                <span className="bg-gray-700/50 px-1.5 py-0.5 rounded text-gray-400">{note.relatedName}</span>
                            )}
                        </div>
                    </div>
                ))
            )}
        </div>
      )}
    </div>
  );
}