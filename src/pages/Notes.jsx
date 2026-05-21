// src/pages/Notes.jsx
import React, { useState, useEffect } from "react";
import { useDatabase } from "../contexts/DatabaseContext";
import "./Notes.css";

export default function Notes() {
  const { user, pushUserData, readUserData, updateUserData, deleteUserData, queryData } = useDatabase();
  const [notes, setNotes] = useState([]);
  const [currentNote, setCurrentNote] = useState({
    title: "",
    content: "",
    id: null
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (user) {
      loadNotes();
    }
  }, [user]);

  const loadNotes = async () => {
    try {
      const result = await readUserData("notes");
      if (result.success && result.data) {
        // Convert object to array
        const notesArray = Object.keys(result.data).map(key => ({
          id: key,
          ...result.data[key]
        }));
        setNotes(notesArray);
      } else {
        setNotes([]);
      }
    } catch (error) {
      console.error("Error loading notes:", error);
    }
  };

  const handleInputChange = (e) => {
    setCurrentNote({
      ...currentNote,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      if (isEditing && currentNote.id) {
        // Update existing note
        await updateUserData(`notes/${currentNote.id}`, {
          title: currentNote.title,
          content: currentNote.content
        });
        setMessage({ type: "success", text: "Note updated successfully!" });
      } else {
        // Create new note
        await pushUserData("notes", {
          title: currentNote.title,
          content: currentNote.content
        });
        setMessage({ type: "success", text: "Note created successfully!" });
      }
      
      // Reset form and reload notes
      setCurrentNote({ title: "", content: "", id: null });
      setIsEditing(false);
      await loadNotes();
    } catch (error) {
      setMessage({ type: "error", text: "Failed to save note. Please try again." });
      console.error("Note save error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (note) => {
    setCurrentNote({
      title: note.title,
      content: note.content,
      id: note.id
    });
    setIsEditing(true);
  };

  const handleDelete = async (noteId) => {
    if (!window.confirm("Are you sure you want to delete this note?")) {
      return;
    }

    setLoading(true);
    try {
      await deleteUserData(`notes/${noteId}`);
      setMessage({ type: "success", text: "Note deleted successfully!" });
      await loadNotes();
    } catch (error) {
      setMessage({ type: "error", text: "Failed to delete note." });
      console.error("Note delete error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setCurrentNote({ title: "", content: "", id: null });
    setIsEditing(false);
    setMessage({ type: "", text: "" });
  };

  return (
    <div className="notes-container">
      <div className="notes-header">
        <h2>My Notes</h2>
        <button 
          className="dashboard-button"
          onClick={() => window.location.href = "/dashboard"}
        >
          Back to Dashboard
        </button>
      </div>

      <div className="notes-content">
        {/* Note Form */}
        <div className="note-form-section">
          <h3>{isEditing ? "Edit Note" : "Create New Note"}</h3>
          <form onSubmit={handleSubmit} className="note-form">
            <div className="form-group">
              <label htmlFor="title">Title</label>
              <input
                type="text"
                id="title"
                name="title"
                value={currentNote.title}
                onChange={handleInputChange}
                placeholder="Enter note title"
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="content">Content</label>
              <textarea
                id="content"
                name="content"
                value={currentNote.content}
                onChange={handleInputChange}
                placeholder="Enter note content"
                rows="5"
                required
                disabled={loading}
              />
            </div>

            {message.text && (
              <div className={`message ${message.type}`}>
                {message.text}
              </div>
            )}

            <div className="form-buttons">
              <button 
                type="submit" 
                className="save-button"
                disabled={loading}
              >
                {loading ? "Saving..." : (isEditing ? "Update Note" : "Create Note")}
              </button>
              {isEditing && (
                <button 
                  type="button" 
                  className="cancel-button"
                  onClick={handleCancel}
                  disabled={loading}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Notes List */}
        <div className="notes-list-section">
          <h3>Your Notes ({notes.length})</h3>
          {notes.length === 0 ? (
            <p className="no-notes">No notes yet. Create your first note!</p>
          ) : (
            <div className="notes-grid">
              {notes.map((note) => (
                <div key={note.id} className="note-card">
                  <h4>{note.title}</h4>
                  <p>{note.content}</p>
                  <div className="note-meta">
                    <small>
                      Created: {new Date(note.createdAt).toLocaleDateString()}
                    </small>
                    {note.updatedAt !== note.createdAt && (
                      <small>
                        Updated: {new Date(note.updatedAt).toLocaleDateString()}
                      </small>
                    )}
                  </div>
                  <div className="note-actions">
                    <button 
                      className="edit-button"
                      onClick={() => handleEdit(note)}
                      disabled={loading}
                    >
                      Edit
                    </button>
                    <button 
                      className="delete-button"
                      onClick={() => handleDelete(note.id)}
                      disabled={loading}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}