const Search = ({ searchTerm, setSearchTerm, onSearch, t }) => {

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && searchTerm.trim() !== "") {
      onSearch();
    }
  };

  return (
    <div className="search-box">
      <input
        type="text"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={t ? t.searchPlaceholder : "Search movies..."}
      />

      <button onClick={() => onSearch()}>
        {t ? t.searchBtn : "Search"}
      </button>
    </div>
  );
};

export default Search;