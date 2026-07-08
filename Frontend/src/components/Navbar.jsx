import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

const Navbar = () => {
  const { username, displayPictures,firstname } = useSelector((store) => store.user);
  const [searchText, setSearchText] = useState("");
  const [users, setUsers] = useState([]);
  const [showSearch, setShowSearch] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const searchRef = useRef(null);
  const nav=useNavigate()

  useEffect(() => {
    if (!searchText.trim()) {
      setUsers([]);
      setHasMore(false);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setSearchLoading(true);
        const res = await axios.get(
          import.meta.env.VITE_BACKEND_URL + "/profile/search",
          {
            params: { username: searchText, skip: 0 },
            withCredentials: true
          }
        );

        setUsers(res.data.users || []);
        setHasMore(res.data.hasMore);
      } catch (error) {
        setUsers([]);
        setHasMore(false);
      } finally {
        setSearchLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchText]);

  const loadMoreUsers = async () => {
    if (searchLoading || !hasMore || !searchText.trim()) return;

    try {
      setSearchLoading(true);

      const res = await axios.get(
        import.meta.env.VITE_BACKEND_URL + "/profile/search",
        {
          params: { username: searchText, skip: users.length },
          withCredentials: true
        }
      );

      setUsers([...users, ...(res.data.users || [])]);
      setHasMore(res.data.hasMore);
    } catch (error) {
      setHasMore(false);
    } finally {
      setSearchLoading(false);
    }
  };

  const handleDropdownScroll = (e) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    const isAtBottom = scrollTop + clientHeight >= scrollHeight - 5;

    if (isAtBottom) {
      loadMoreUsers();
    }
  };

  useEffect(() => {
    function handleClickOutside(e) {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSearch(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <nav className="w-full h-16 px-6 bg-black border-b border-gray-200 flex items-center justify-between shadow-sm">
      <h2 className="text-2xl font-bold text-white ">
        Connect Me
      </h2>

      <div ref={searchRef} className="relative">
        <input
          value={searchText}
          onChange={(e) => {
            setSearchText(e.target.value);
            setShowSearch(true);
          }}
          onFocus={() => setShowSearch(true)}
          type="text"
          placeholder="Search..."
          className="w-80 px-4 py-2 rounded-full bg-white border border-gray-400 outline-none focus:border-indigo-500 focus:ring focus:ring-indigo-100 transition text-gray-700"
        />

        {showSearch && searchText.trim() && (
          <div
            onScroll={handleDropdownScroll}
            className="absolute left-0 top-12 z-50 max-h-80 w-80 overflow-y-auto rounded-2xl border border-white/10 bg-slate-950 text-white shadow-2xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {users.length === 0 ? (
              <p className="px-4 py-3 text-sm text-slate-400">
                {searchLoading ? 'Searching...' : 'No users found'}
              </p>
            ) : (
              <>
                {users.map((item) => (
                  <div
                    key={item._id}
                    onClick={() => {
                      setSearchText("");
                      setShowSearch(false);
                      nav(`/profile/${item.username}`);
                    }}
                    className="flex cursor-pointer items-center gap-3 border-b border-white/10 px-4 py-3 transition last:border-b-0 hover:bg-white/10"
                  >
                    <img
                      src={
                        item.displayPictures ||
                        "https://imgs.search.brave.com/5SarGZqfoO06IuM92rJH7DBT-IhrDYvH1ahqxvNq2W4/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly93d3cu/c2h1dHRlcnN0b2Nr/LmNvbS9pbWFnZS12/ZWN0b3IvZGVmYXVs/dC1hdmF0YXItcHJv/ZmlsZS1zb2NpYWwt/bWVkaWEtMjYwbnct/MTkyMDMzMTIyNi5q/cGc"
                      }
                      alt={item.username}
                      className="h-10 w-10 rounded-full border border-indigo-500 object-cover"
                    />

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">
                        {`${item.firstname || ""} ${item.lastname || ""}`.trim() || item.username}
                      </p>
                      <p className="truncate text-xs text-indigo-200">
                        @{item.username}
                      </p>
                    </div>
                  </div>
                ))}

                {searchLoading && (
                  <p className="px-4 py-3 text-center text-xs text-slate-400">
                    Loading more...
                  </p>
                )}
              </>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-3">
        <span className="font-medium text-white">
          {firstname || username || "User"}
        </span>

        <img
          onClick={()=>{
              nav("/profile")
          }}
          src={
            displayPictures ||
            "https://imgs.search.brave.com/5SarGZqfoO06IuM92rJH7DBT-IhrDYvH1ahqxvNq2W4/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly93d3cu/c2h1dHRlcnN0b2Nr/LmNvbS9pbWFnZS12/ZWN0b3IvZGVmYXVs/dC1hdmF0YXItcHJv/ZmlsZS1zb2NpYWwt/bWVkaWEtMjYwbnct/MTkyMDMzMTIyNi5q/cGc"
          }
          alt="profile"
          className="w-10 h-10 rounded-full object-cover border-2 border-indigo-500 cursor-pointer"
        />
      </div>
    </nav>
  );
};

export default Navbar;
