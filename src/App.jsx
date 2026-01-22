import { useState, useEffect } from 'react';
import { BookOpen, Plus, Edit2, Trash2, Download, Upload, Share2, Search, X, Check } from 'lucide-react';
import './App.css';

function App() {
  const [collections, setCollections] = useState([]);
  const [currentCollection, setCurrentCollection] = useState(null);
  const [showCreateCollection, setShowCreateCollection] = useState(false);
  const [showAddCard, setShowAddCard] = useState(false);
  const [editingCard, setEditingCard] = useState(null);
  const [studyMode, setStudyMode] = useState(false);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showImport, setShowImport] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('flashstudent_collections');
    if (saved) {
      setCollections(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    if (collections.length > 0) {
      localStorage.setItem('flashstudent_collections', JSON.stringify(collections));
    }
  }, [collections]);

  const createCollection = (name) => {
    const newCollection = {
      id: Date.now(),
      name,
      cards: [],
      createdAt: new Date().toISOString()
    };
    setCollections([...collections, newCollection]);
    setShowCreateCollection(false);
  };

  const addCard = (front, back) => {
    if (!currentCollection) return;
    const newCard = { id: Date.now(), front, back };
    const updated = collections.map(c => 
      c.id === currentCollection.id 
        ? { ...c, cards: [...c.cards, newCard] }
        : c
    );
    setCollections(updated);
    setCurrentCollection({ ...currentCollection, cards: [...currentCollection.cards, newCard] });
    setShowAddCard(false);
  };

  const updateCard = (cardId, front, back) => {
    const updated = collections.map(c => 
      c.id === currentCollection.id 
        ? { ...c, cards: c.cards.map(card => 
            card.id === cardId ? { ...card, front, back } : card
          )}
        : c
    );
    setCollections(updated);
    setCurrentCollection({
      ...currentCollection,
      cards: currentCollection.cards.map(card => 
        card.id === cardId ? { ...card, front, back } : card
      )
    });
    setEditingCard(null);
  };

  const deleteCard = (cardId) => {
    const updated = collections.map(c => 
      c.id === currentCollection.id 
        ? { ...c, cards: c.cards.filter(card => card.id !== cardId) }
        : c
    );
    setCollections(updated);
    setCurrentCollection({
      ...currentCollection,
      cards: currentCollection.cards.filter(card => card.id !== cardId)
    });
  };

  const deleteCollection = (collectionId) => {
    setCollections(collections.filter(c => c.id !== collectionId));
    if (currentCollection?.id === collectionId) {
      setCurrentCollection(null);
    }
  };

  const exportCollection = (collection) => {
    const dataStr = JSON.stringify(collection, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${collection.name.replace(/\s+/g, '_')}_flashcards.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const importCollection = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target.result);
        const newCollection = {
          ...imported,
          id: Date.now(),
          createdAt: new Date().toISOString()
        };
        setCollections([...collections, newCollection]);
        setShowImport(false);
      } catch (error) {
        alert('Error importing file. Please check the file format.');
      }
    };
    reader.readAsText(file);
  };

  const startStudy = () => {
    if (currentCollection?.cards.length > 0) {
      setStudyMode(true);
      setCurrentCardIndex(0);
      setIsFlipped(false);
    }
  };

  const nextCard = () => {
    if (currentCardIndex < currentCollection.cards.length - 1) {
      setCurrentCardIndex(currentCardIndex + 1);
      setIsFlipped(false);
    }
  };

  const prevCard = () => {
    if (currentCardIndex > 0) {
      setCurrentCardIndex(currentCardIndex - 1);
      setIsFlipped(false);
    }
  };

  const filteredCards = currentCollection?.cards.filter(card =>
    card.front.toLowerCase().includes(searchTerm.toLowerCase()) ||
    card.back.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  if (!currentCollection && !studyMode) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900">
        <div className="container mx-auto px-4 py-8 max-w-6xl">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-3 mb-4">
              <BookOpen className="w-12 h-12 text-amber-300" />
              <h1 className="text-5xl font-bold text-white">FlashStudent</h1>
            </div>
            <p className="text-purple-200 text-lg">Create, study, and share flashcard collections</p>
          </div>

          <div className="flex gap-4 mb-8 justify-center flex-wrap">
            <button
              onClick={() => setShowCreateCollection(true)}
              className="bg-amber-400 hover:bg-amber-500 text-purple-900 font-semibold px-6 py-3 rounded-lg flex items-center gap-2 transition-all transform hover:scale-105"
            >
              <Plus className="w-5 h-5" />
              New Collection
            </button>
            <button
              onClick={() => setShowImport(true)}
              className="bg-purple-600 hover:bg-purple-700 text-white font-semibold px-6 py-3 rounded-lg flex items-center gap-2 transition-all"
            >
              <Upload className="w-5 h-5" />
              Import Collection
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {collections.map(collection => (
              <div key={collection.id} className="bg-white/10 backdrop-blur-sm rounded-xl p-6 hover:bg-white/20 transition-all">
                <h3 className="text-2xl font-bold text-white mb-2">{collection.name}</h3>
                <p className="text-purple-200 mb-4">{collection.cards.length} cards</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setCurrentCollection(collection)}
                    className="flex-1 bg-amber-400 hover:bg-amber-500 text-purple-900 font-semibold py-2 rounded-lg transition-all"
                  >
                    Open
                  </button>
                  <button
                    onClick={() => exportCollection(collection)}
                    className="bg-purple-600 hover:bg-purple-700 text-white p-2 rounded-lg transition-all"
                    title="Download"
                  >
                    <Download className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => deleteCollection(collection.id)}
                    className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-lg transition-all"
                    title="Delete"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {collections.length === 0 && (
            <div className="text-center text-purple-200 mt-12">
              <p className="text-xl">No collections yet. Create your first one to get started!</p>
            </div>
          )}

          {showCreateCollection && (
            <Modal onClose={() => setShowCreateCollection(false)} title="Create New Collection">
              <CreateCollectionForm onCreate={createCollection} />
            </Modal>
          )}

          {showImport && (
            <Modal onClose={() => setShowImport(false)} title="Import Collection">
              <input
                type="file"
                accept=".json"
                onChange={importCollection}
                className="w-full px-4 py-2 rounded-lg border-2 border-purple-300 focus:border-amber-400 outline-none"
              />
              <p className="text-gray-600 text-sm mt-2">Select a .json file to import</p>
            </Modal>
          )}
        </div>
      </div>
    );
  }

  if (studyMode && currentCollection) {
    const card = currentCollection.cards[currentCardIndex];
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 flex items-center justify-center p-4">
        <div className="w-full max-w-2xl">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-white mb-2">{currentCollection.name}</h2>
            <p className="text-purple-200">Card {currentCardIndex + 1} of {currentCollection.cards.length}</p>
          </div>

          <div
            onClick={() => setIsFlipped(!isFlipped)}
            className="bg-white rounded-2xl shadow-2xl p-12 min-h-[300px] flex items-center justify-center cursor-pointer hover:shadow-amber-400/50 transition-all transform hover:scale-105"
          >
            <p className="text-3xl text-center text-purple-900 font-semibold">
              {isFlipped ? card.back : card.front}
            </p>
          </div>

          <p className="text-center text-purple-200 mt-4">Click card to flip</p>

          <div className="flex gap-4 mt-8 justify-center flex-wrap">
            <button
              onClick={prevCard}
              disabled={currentCardIndex === 0}
              className="bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-semibold px-6 py-3 rounded-lg transition-all disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <button
              onClick={() => setStudyMode(false)}
              className="bg-amber-400 hover:bg-amber-500 text-purple-900 font-semibold px-6 py-3 rounded-lg transition-all"
            >
              End Study
            </button>
            <button
              onClick={nextCard}
              disabled={currentCardIndex === currentCollection.cards.length - 1}
              className="bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-semibold px-6 py-3 rounded-lg transition-all disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <div>
            <button
              onClick={() => setCurrentCollection(null)}
              className="text-purple-200 hover:text-white mb-2 flex items-center gap-2"
            >
              ← Back to Collections
            </button>
            <h2 className="text-4xl font-bold text-white">{currentCollection.name}</h2>
            <p className="text-purple-200">{currentCollection.cards.length} cards</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={startStudy}
              disabled={currentCollection.cards.length === 0}
              className="bg-amber-400 hover:bg-amber-500 disabled:bg-amber-300 text-purple-900 font-semibold px-6 py-3 rounded-lg flex items-center gap-2 transition-all disabled:cursor-not-allowed"
            >
              <BookOpen className="w-5 h-5" />
              Study
            </button>
            <button
              onClick={() => exportCollection(currentCollection)}
              className="bg-purple-600 hover:bg-purple-700 text-white font-semibold px-4 py-3 rounded-lg transition-all"
              title="Download Collection"
            >
              <Share2 className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="mb-6 flex gap-4 flex-wrap">
          <div className="flex-1 relative min-w-[200px]">
            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search cards..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border-2 border-purple-300 focus:border-amber-400 outline-none"
            />
          </div>
          <button
            onClick={() => setShowAddCard(true)}
            className="bg-amber-400 hover:bg-amber-500 text-purple-900 font-semibold px-6 py-2 rounded-lg flex items-center gap-2 transition-all"
          >
            <Plus className="w-5 h-5" />
            Add Card
          </button>
        </div>

        <div className="space-y-4">
          {filteredCards.map(card => (
            <div key={card.id} className="bg-white/10 backdrop-blur-sm rounded-xl p-6 hover:bg-white/20 transition-all">
              <div className="flex gap-6 flex-wrap">
                <div className="flex-1 min-w-[200px]">
                  <p className="text-amber-300 font-semibold mb-2">Front:</p>
                  <p className="text-white text-lg">{card.front}</p>
                </div>
                <div className="flex-1 min-w-[200px]">
                  <p className="text-amber-300 font-semibold mb-2">Back:</p>
                  <p className="text-white text-lg">{card.back}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setEditingCard(card)}
                    className="bg-purple-600 hover:bg-purple-700 text-white p-2 rounded-lg transition-all"
                  >
                    <Edit2 className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => deleteCard(card.id)}
                    className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-lg transition-all"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredCards.length === 0 && (
          <div className="text-center text-purple-200 mt-12">
            <p className="text-xl">
              {searchTerm ? 'No cards match your search.' : 'No cards yet. Add your first card to get started!'}
            </p>
          </div>
        )}

        {(showAddCard || editingCard) && (
          <Modal 
            onClose={() => {
              setShowAddCard(false);
              setEditingCard(null);
            }} 
            title={editingCard ? 'Edit Card' : 'Add New Card'}
          >
            <CardForm 
              card={editingCard}
              onSubmit={(front, back) => {
                if (editingCard) {
                  updateCard(editingCard.id, front, back);
                } else {
                  addCard(front, back);
                }
              }}
            />
          </Modal>
        )}
      </div>
    </div>
  );
}

function CreateCollectionForm({ onCreate }) {
  const [name, setName] = useState('');

  const handleSubmit = () => {
    if (name.trim()) {
      onCreate(name);
    }
  };

  return (
    <div>
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Collection name"
        className="w-full px-4 py-2 rounded-lg border-2 border-purple-300 focus:border-amber-400 outline-none"
        onKeyPress={(e) => e.key === 'Enter' && handleSubmit()}
      />
      <button
        onClick={handleSubmit}
        className="w-full mt-4 bg-amber-400 hover:bg-amber-500 text-purple-900 font-semibold py-2 rounded-lg transition-all"
      >
        Create
      </button>
    </div>
  );
}

function CardForm({ card, onSubmit }) {
  const [front, setFront] = useState(card?.front || '');
  const [back, setBack] = useState(card?.back || '');

  const handleSubmit = () => {
    if (front.trim() && back.trim()) {
      onSubmit(front, back);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-gray-700 font-semibold mb-2">Front</label>
        <textarea
          value={front}
          onChange={(e) => setFront(e.target.value)}
          placeholder="Enter question or term"
          className="w-full px-4 py-2 rounded-lg border-2 border-purple-300 focus:border-amber-400 outline-none min-h-[100px]"
        />
      </div>
      <div>
        <label className="block text-gray-700 font-semibold mb-2">Back</label>
        <textarea
          value={back}
          onChange={(e) => setBack(e.target.value)}
          placeholder="Enter answer or definition"
          className="w-full px-4 py-2 rounded-lg border-2 border-purple-300 focus:border-amber-400 outline-none min-h-[100px]"
        />
      </div>
      <button
        onClick={handleSubmit}
        className="w-full mt-6 bg-amber-400 hover:bg-amber-500 text-purple-900 font-semibold py-3 rounded-lg transition-all flex items-center justify-center gap-2"
      >
        <Check className="w-5 h-5" />
        {card ? 'Update Card' : 'Add Card'}
      </button>
    </div>
  );
}

function Modal({ children, onClose, title }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" onClick={onClose}>
      <div className="bg-white rounded-2xl p-6 max-w-md w-full" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-2xl font-bold text-purple-900">{title}</h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-all"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export default App;