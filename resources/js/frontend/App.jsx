import { useEffect, useState } from "react";
import axios from "axios";
import "./index.css";

const API = "/api/tasks";

function App() {
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [toast, setToast] = useState({ message: "", visible: false });
  const [filter, setFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [formTitle, setFormTitle] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formErrors, setFormErrors] = useState({});

  const showToast = (msg) => {
    setToast({ message: msg, visible: true });
    setTimeout(() => {
      setToast({ message: msg, visible: false });
    }, 3000);
  };

  const fetchTasks = async (query = "") => {
    try {
      const url = query ? `${API}?search=${query}` : API;
      const res = await axios.get(url);
      setTasks(res.data);
      setError(null);
    } catch (err) {
      setError("Gagal memuat data dari server.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleTask = async (task) => {
    if (task.is_completed) return;

    setTasks(
      tasks.map((t) =>
        t.id === task.id ? { ...t, is_completed: true } : t
      )
    );
    try {
      await axios.patch(`${API}/${task.id}/complete`);
      showToast("Tugas diselesaikan!");
    } catch (err) {
      fetchTasks();
      console.error(err);
      if (err.response && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError("Gagal mengubah status tugas.");
      }
    }
  };

  const deleteTask = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm("Yakin ingin menghapus tugas ini?")) return;
    
    const prevTasks = [...tasks];
    setTasks(tasks.filter(t => t.id !== id));

    try {
      await axios.delete(`${API}/${id}`);
      showToast("Tugas dihapus!");
    } catch (err) {
      setTasks(prevTasks);
      console.error(err);
      alert("Gagal menghapus tugas.");
    }
  };

  const openModal = (mode, e = null, task = null) => {
    if (e) e.stopPropagation();
    
    setModalMode(mode);
    setIsModalOpen(true);
    setFormErrors({});

    if (mode === "edit" && task) {
      setEditingTaskId(task.id);
      setFormTitle(task.title);
      setFormDescription(task.description || "");
    } else {
      setEditingTaskId(null);
      setFormTitle("");
      setFormDescription("");
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingTaskId(null);
    setFormTitle("");
    setFormDescription("");
    setFormErrors({});
  };

  const submitForm = async () => {
    setFormErrors({});
    if (!formTitle.trim()) {
      setFormErrors({ title: "Title wajib diisi!" });
      return;
    }

    if (modalMode === "add") {
      try {
        const res = await axios.post(API, { title: formTitle, description: formDescription });
        setTasks([...tasks, res.data]);
        showToast("Tugas berhasil ditambahkan!");
        closeModal();
      } catch (err) {
        console.error(err);
        if (err.response?.status === 422) {
          setFormErrors(err.response.data.errors);
        } else {
          alert(err.response?.data?.message || "Gagal menambahkan task.");
        }
      }
    }
    else if (modalMode === "edit") {
      try {
        await axios.put(`${API}/${editingTaskId}`, {
          title: formTitle,
          description: formDescription
        });
        setTasks(tasks.map((t) =>
          t.id === editingTaskId ? { ...t, title: formTitle, description: formDescription } : t
        ));
        showToast("Tugas berhasil diperbarui!");
        closeModal();
      } catch (err) {
        console.error(err);
        if (err.response?.status === 422) {
          setFormErrors(err.response.data.errors);
        } else {
          alert(err.response?.data?.message || "Gagal memperbarui tugas.");
        }
      }
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchTasks(searchQuery);
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const completedCount = tasks.filter(t => t.is_completed).length;

  const filteredTasks = tasks.filter(t => {
    if (filter === "active") return !t.is_completed;
    if (filter === "completed") return t.is_completed;
    return true; 
  });

  return (
    <div className="app-container">
      <div className={`toast ${toast.visible ? "show" : ""}`}>
        {toast.message}
      </div>

      {isModalOpen && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>{modalMode === "add" ? "Tambah Tugas Baru" : "Edit Tugas"}</h2>
            <div className="inputs modal-inputs">
              <input
                value={formTitle}
                onChange={(e) => { setFormTitle(e.target.value); setFormErrors({}); }}
                placeholder="Title (Wajib)..."
                className={formErrors.title ? "error" : ""}
                autoFocus
                onKeyDown={(e) => e.key === "Enter" && submitForm()}
              />
              {formErrors.title && <span className="input-error-msg">{formErrors.title}</span>}
              <textarea
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                placeholder="Deskripsi (Opsional)..."
                rows="3"
              />
            </div>
            <div className="modal-actions">
              <button className="btn-cancel" onClick={closeModal}>Batal</button>
              <button className="btn-save" onClick={submitForm}>Simpan</button>
            </div>
          </div>
        </div>
      )}

      <div className="header">
        <h1>Todo List</h1>
        <p>
          {tasks.length > 0 
            ? `${completedCount} dari ${tasks.length} task selesai` 
            : "Mulai tambahkan task barumu!"}
        </p>
      </div>

      {error && <div className="error-msg">{error}</div>}

      <div className="top-actions" style={{ display: 'flex', gap: '10px', marginBottom: '25px', height: '48px' }}>
        <input
          className="search-input"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari tugas..."
          style={{
            flex: 1,
            padding: '0 16px',
            borderRadius: '8px',
            border: '2px solid #e0e6ed',
            outline: 'none',
            fontSize: '15px'
          }}
        />
        <button
          className="btn-add-main"
          onClick={() => openModal('add')}
          style={{ height: '100%', margin: 0, display: 'flex', alignItems: 'center' }}
        >
          + Tambah
        </button>
      </div>

      <div className="filters">
        <button 
          className={filter === "all" ? "active" : ""} 
          onClick={() => setFilter("all")}
        >
          Semua
        </button>
        <button 
          className={filter === "active" ? "active" : ""} 
          onClick={() => setFilter("active")}
        >
          Aktif
        </button>
        <button 
          className={filter === "completed" ? "active" : ""} 
          onClick={() => setFilter("completed")}
        >
          Selesai
        </button>
      </div>

      {isLoading ? (
        <div className="empty-state">Memuat...</div>
      ) : filteredTasks.length === 0 ? (
        <div className="empty-state">
          {searchQuery
            ? "Tidak ada tugas yang sesuai pencarian."
            : filter === "all"
              ? "Yay! Tidak ada task yang tersisa."
              : "Tidak ada task di kategori ini."}
        </div>
      ) : (
        <ul className="task-list">
          {filteredTasks.map((task) => (
            <li
              key={task.id}
              className={`task-item ${task.is_completed ? "completed" : ""}`}
            >
              <div className="checkbox" onClick={() => toggleTask(task)}></div>
              <div className="task-content">
                <span className="task-text">{task.title}</span>
                {task.description && (
                  <span className="task-desc">{task.description}</span>
                )}
              </div>
              
              <div className="task-actions">
                {!task.is_completed && (
                  <button 
                    className="btn-icon" 
                    onClick={(e) => openModal('edit', e, task)}
                    title="Edit"
                  >
                    ✎
                  </button>
                )}
                {!task.is_completed && (
                  <button 
                    className="btn-icon btn-delete" 
                    onClick={(e) => deleteTask(e, task.id)}
                    title="Hapus"
                  >
                    ✖
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default App;