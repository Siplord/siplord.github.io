class MusicPlayer {
    constructor() {
        this.audio = document.getElementById("audioPlayer");
        this.currentSongIndex = 0;
        this.songs = [];
        this.favoriteSongs = [];
        this.filteredSongs = [];
        this.isPlaying = false;
        this.repeatMode = false;
        this.searchTerm = "";
        this.isSearchActive = false;
        this.audio.volume = 1;
        this.initializeElements();
        this.loadMusic();
        this.setupEventListeners();
    }
    initializeElements() {
        this.playPauseBtn = document.getElementById("playPauseBtn");
        this.prevBtn = document.getElementById("prevBtn");
        this.nextBtn = document.getElementById("nextBtn");
        this.repeatBtn = document.getElementById("repeatBtn");
        this.progressBar = document.getElementById("progressBar");
        this.progress = document.getElementById("progress");
        this.currentTime = document.getElementById("currentTime");
        this.totalTime = document.getElementById("totalTime");
        this.volumeSlider = document.getElementById("volumeSlider");
        this.volumeValue = document.getElementById("volumeValue");
        this.songList = document.getElementById("songList");
        this.recentSongList = document.getElementById("recentSongList");
        this.currentTitle = document.getElementById("currentTitle");
        this.currentInfo = document.getElementById("currentInfo");
        this.searchInput = document.getElementById("searchInput");
        this.searchInfo = document.getElementById("searchInfo");
    }
    async loadMusic() {
        try {
            const [musicRes, favRes] = await Promise.all([
                fetch("songs.json", { cache: "no-cache" }),
                fetch("assets/json/favorites.json")
            ]);
            this.songs = await musicRes.json();
            // Sort all songs by modified date (newest first)
            this.songs.sort((a, b) => b.modified - a.modified);

            // Load favorite song paths from JSON
            const favoritePaths = await favRes.json();
            this.favoriteSongs = favoritePaths
                .map(path => this.songs.find(song => song.path === path))
                .filter(Boolean);

            this.filteredSongs = [...this.songs];
            this.displaySongs();
            this.displayFavoriteSongs();
            this.updateSearchInfo();
        } catch (t) {
            console.error("error loading music or favorites:", t);
            this.songList.innerHTML = '<li class="loading">error loading music files</li>';
            this.recentSongList && (this.recentSongList.innerHTML = '<li class="loading">error loading music files</li>');
        }
    }
    displaySongs() {
        const t = this.isSearchActive ? this.filteredSongs : this.songs;
        if (this.songs.length !== 0) {
            if (this.isSearchActive && t.length === 0) {
                this.songList.innerHTML = '<li class="no-results">no songs match your search</li>';
            } else {
                this.songList.innerHTML = t.map((t, e) => {
                    const s = this.songs.findIndex(e => e.path === t.path),
                        n = s === this.currentSongIndex && this.isPlaying ? "fa-pause" : "fa-play";
                    return `
            <li class="song-item" data-index="${s}" role="listitem" tabindex="0">
                <div class="song-number">${e + 1}</div>
                <div class="song-details">
                    <div class="song-name">${this.highlightSearchTerm(t.name)}</div>
                    <div class="song-duration">${this.highlightSearchTerm(t.duration || "unknown")} • ${this.highlightSearchTerm(t.size)}</div>
                </div>
                <button class="song-play-btn" data-index="${s}" aria-label="Play/Pause">
                    <i class="fas ${n}"></i>
                </button>
            </li>
        `;
                }).join("");
                setTimeout(() => {
                    document.querySelectorAll("#songList .song-item").forEach(t => {
                        t.addEventListener("click", e => {
                            if (e.target.closest(".song-play-btn")) return;
                            const s = parseInt(t.dataset.index);
                            this.playSong(s);
                        });
                        t.addEventListener('keydown', e => {
                            if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                const s = parseInt(t.dataset.index);
                                this.playSong(s);
                            }
                        });
                    });
                    document.querySelectorAll("#songList .song-play-btn").forEach(t => {
                        t.addEventListener("click", e => {
                            e.stopPropagation();
                            const s = parseInt(t.dataset.index);
                            this.toggleSongPlayback(s);
                        });
                    });
                }, 0);
            }
        } else {
            this.songList.innerHTML = '<li class="loading">no music files found</li>';
        }
    }
    displayFavoriteSongs() {
        if (!this.recentSongList) return;
        const t = this.favoriteSongs;
        if (t.length !== 0) {
            this.recentSongList.innerHTML = t.map((song, e) => {
                const s = this.songs.findIndex(x => x.path === song.path),
                    n = s === this.currentSongIndex && this.isPlaying ? "fa-pause" : "fa-play";
                return `
                <li class="song-item" data-index="${s}" role="listitem" tabindex="0">
                    <div class="song-number">${e + 1}</div>
                    <div class="song-details">
                        <div class="song-name">${this.escapeHtml(song.name)}</div>
                        <div class="song-duration">${this.escapeHtml(song.duration || "unknown")} • ${this.escapeHtml(song.size)}</div>
                    </div>
                    <button class="song-play-btn" data-index="${s}" aria-label="Play/Pause">
                        <i class="fas ${n}"></i>
                    </button>
                </li>
            `;
            }).join("");
            setTimeout(() => {
                this.recentSongList.querySelectorAll(".song-item").forEach(t => {
                    t.addEventListener("click", e => {
                        if (e.target.closest(".song-play-btn")) return;
                        const s = parseInt(t.dataset.index);
                        this.playSong(s);
                    });
                    t.addEventListener('keydown', e => {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            const s = parseInt(t.dataset.index);
                            this.playSong(s);
                        }
                    });
                });
                this.recentSongList.querySelectorAll(".song-play-btn").forEach(t => {
                    t.addEventListener("click", e => {
                        e.stopPropagation();
                        const s = parseInt(t.dataset.index);
                        this.toggleSongPlayback(s);
                    });
                });
            }, 0);
        } else {
            this.recentSongList.innerHTML = '<li class="loading">no favorite songs found</li>';
        }
    }
    handleSearch(t) {
        this.searchTerm = t.toLowerCase().trim();
        this.isSearchActive = this.searchTerm.length > 0;
        this.filteredSongs = this.isSearchActive ? this.songs.filter(t => this.matchesSearch(t)) : [...this.songs];
        this.displaySongs();
        this.updateSearchInfo();
    }
    matchesSearch(t) {
        return [t.name.toLowerCase(), t.extension.toLowerCase(), t.duration?.toLowerCase() || "", t.size.toLowerCase()].some(t => t.includes(this.searchTerm))
    }
    clearSearchResults() {
        this.searchInput.value = "";
        this.handleSearch("");
    }
    songUrl(path) {
        // Songs are plain files in the music folder; encode each part of the path
        return "music/" + String(path).split("/").map(encodeURIComponent).join("/");
    }
    escapeHtml(t) {
        return String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
    }
    updateSearchInfo() {
        if (this.isSearchActive) {
            const t = this.filteredSongs.length;
            this.searchInfo.textContent = 0 === t ? `no songs found for "${this.searchTerm}"` : `found ${t} song${1 !== t ? "s" : ""}`
        } else this.searchInfo.textContent = ""
    }
    highlightSearchTerm(t) {
        t = String(t);
        if (!this.isSearchActive || !this.searchTerm) return this.escapeHtml(t);
        // Split on the search term so each piece can be escaped before adding the highlight markup
        const e = new RegExp(`(${this.searchTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
        return t.split(e).map((part, i) => i % 2 === 1
            ? `<span style="background: rgba(139, 92, 246, 0.3); padding: 1px 2px; border-radius: 2px;">${this.escapeHtml(part)}</span>`
            : this.escapeHtml(part)).join("");
    }
    setupEventListeners() {
        this.playPauseBtn.addEventListener("click", () => this.togglePlay());
        this.prevBtn.addEventListener("click", () => this.previousSong());
        this.nextBtn.addEventListener("click", () => this.nextSong());
        this.repeatBtn.addEventListener("click", () => this.toggleRepeat());
        this.progressBar.addEventListener("click", t => {
            const e = this.progressBar.getBoundingClientRect(),
                s = (t.clientX - e.left) / e.width;
            this.audio.currentTime = s * this.audio.duration
        });
        this.volumeSlider.addEventListener("input", t => {
            const e = t.target.value / 100;
            this.audio.volume = e, this.volumeValue.textContent = t.target.value + "%"
        });
        this.audio.addEventListener("timeupdate", () => this.updateProgress());
        this.audio.addEventListener("ended", () => this.handleSongEnd());
        this.audio.addEventListener("loadedmetadata", () => this.updateDuration());
        this.searchInput.addEventListener("input", t => this.handleSearch(t.target.value));
        this.searchInput.addEventListener("keydown", t => {
            "Enter" === t.key && (t.preventDefault(), this.handleSearch(t.target.value))
        }), document.addEventListener("keydown", t => {
            "Space" === t.code && "INPUT" !== t.target.tagName && "TEXTAREA" !== t.target.tagName && (t.preventDefault(), this.togglePlay())
        })
    }
    playSong(t) {
        if (t < 0 || t >= this.songs.length) return;
        this.currentSongIndex = t;
        const e = this.songs[t];
        this.audio.src = this.songUrl(e.path), this.currentTitle.textContent = e.name, this.currentInfo.textContent = `track ${t + 1} of ${this.songs.length}`, document.querySelectorAll(".song-item").forEach(e => {
            const s = parseInt(e.dataset.index);
            e.classList.toggle("active", s === t)
        }), this.audio.play(), this.isPlaying = !0, this.playPauseBtn.innerHTML = '<i class="fas fa-pause"></i>', this.updateAllPlayButtonStates()
    }
    toggleSongPlayback(t) {
        if (t < 0 || t >= this.songs.length) return;
        // If clicking the currently selected song, toggle pause/resume without resetting the source
        if (this.currentSongIndex === t) {
            if (this.isPlaying) {
                this.audio.pause();
                this.isPlaying = false;
                this.playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
            } else {
                // If audio.src is empty or doesn't match the current song, load it first
                const currentPath = this.songs[t]?.path || '';
                if (!this.audio.src || !this.audio.src.endsWith(this.songUrl(currentPath))) {
                    this.playSong(t);
                    return;
                }
                this.audio.play();
                this.isPlaying = true;
                this.playPauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
            }
        } else {
            // Different song selected — start it from the beginning
            this.playSong(t);
        }
        this.updateAllPlayButtonStates();
    }
    updateAllPlayButtonStates() {
        document.querySelectorAll(".song-play-btn").forEach(t => {
            const e = parseInt(t.dataset.index),
                s = t.querySelector("i");
            e === this.currentSongIndex && this.isPlaying ? s.className = "fas fa-pause" : s.className = "fas fa-play"
        })
    }
    togglePlay() {
        if (0 !== this.songs.length) {
            if (this.isPlaying) this.audio.pause(), this.playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
            else {
                if ("" === this.audio.src) return void this.playSong(0);
                this.audio.play(), this.playPauseBtn.innerHTML = '<i class="fas fa-pause"></i>'
            }
            this.isPlaying = !this.isPlaying, this.updateAllPlayButtonStates()
        }
    }
    previousSong() {
        const t = this.currentSongIndex > 0 ? this.currentSongIndex - 1 : this.songs.length - 1;
        this.playSong(t)
    }
    nextSong() {
        const t = this.currentSongIndex < this.songs.length - 1 ? this.currentSongIndex + 1 : 0;
        this.playSong(t)
    }
    toggleRepeat() {
        this.repeatMode = !this.repeatMode, this.updateRepeatButton()
    }
    updateRepeatButton() {
        this.repeatBtn.classList.remove("repeat-active", "repeat-one"), this.repeatMode ? (this.repeatBtn.classList.add("repeat-active", "repeat-one"), this.repeatBtn.title = "repeat current song") : this.repeatBtn.title = "no repeat"
    }
    handleSongEnd() {
        this.repeatMode ? (this.audio.currentTime = 0, this.audio.play()) : this.currentSongIndex < this.songs.length - 1 ? this.nextSong() : (this.isPlaying = !1, this.playPauseBtn.innerHTML = '<i class="fas fa-play"></i>')
    }
    updateProgress() {
        if (this.audio.duration) {
            const t = this.audio.currentTime / this.audio.duration * 100;
            this.progress.style.width = t + "%", this.currentTime.textContent = this.formatTime(this.audio.currentTime)
        }
    }
    updateDuration() {
        this.totalTime.textContent = this.formatTime(this.audio.duration)
    }
    formatTime(t) {
        return `${Math.floor(t / 60)}:${Math.floor(t % 60).toString().padStart(2, "0")}`
    }
}
window.addEventListener("DOMContentLoaded", () => {
    new MusicPlayer
});