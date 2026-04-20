// This file builds the Inbox page.
// It fetches message headers from the backend, fetches one full message when clicked,
// and controls the UI for filters, search, compose, reply, and delete.

import { useEffect, useMemo, useState } from "react";
import "../inbox.css";
import { useAuth } from "../context/AuthContext.jsx";

/**
 * Inbox page
 *
 * Main backend-connected parts:
 * - fetch inbox headers from /api/v1/inbox
 * - fetch one full message from /api/v1/messages/{id}
 * - protect UI from null sender / empty body
 *
 * UI-only parts for now:
 * - filters
 * - search
 * - reply / reply all
 * - delete
 * - compose
 *
 * Those UI-only actions only change React state for now.
 * No POST / DELETE endpoint yet.
 */

// Blank draft state for compose modal.
const EMPTY_DRAFT = { course: "", to: "", subject: "", body: "" };

/**
 * Safe text helper.
 * If value missing / blank, use fallback.
 * Prevents empty UI.
 */
function safeText(value, fallback) {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

/**
 * Short timestamp.
 * Used in left message list.
 */
function formatShortTimestamp(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/**
 * Longer timestamp.
 * Used in right detail panel.
 */
function formatLongTimestamp(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/**
 * Small fetch helper.
 * Throws if request fails.
 * Accepts an authHeaders object so the caller can inject the JWT.
 */
async function getJson(url, authHeaders) {
  const response = await fetch(url, { headers: authHeaders });

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  return response.json();
}

/**
 * Search helper for inbox list.
 * Checks sender / subject / course / mailbox text.
 */
function matchesSearch(header, query) {
  if (!query.trim()) return true;

  const q = query.toLowerCase();

  const haystack = [
    header.sender,
    header.subject,
    header.course,
    header.mailbox,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return haystack.includes(q);
}

export default function InboxPage() {
  const { user } = useAuth();
  // Auth headers sent with every API request.
  // The inbox backend now prefers the JWT principal, and the email header keeps
  // the demo fallback path aligned with the currently signed-in user.
  const authHeaders = useMemo(() => {
    if (!user) return {};

    const headers = {};

    if (user.token) {
      headers.Authorization = `Bearer ${user.token}`;
    }

    if (user.email) {
      headers["X-Demo-User"] = user.email;
    }

    return headers;
  }, [user]);

  // Left list data from /api/v1/inbox
  const [headers, setHeaders] = useState([]);

  // Cache for full message detail by id.
  // Avoids re-fetching same message again and again.
  const [detailsById, setDetailsById] = useState({});

  // Currently selected message id.
  const [selectedId, setSelectedId] = useState(null);

  // Top toolbar filters.
  const [courseFilter, setCourseFilter] = useState("all");
  const [mailboxFilter, setMailboxFilter] = useState("inbox");
  const [search, setSearch] = useState("");

  // Loading / error state.
  const [loadingHeaders, setLoadingHeaders] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [listError, setListError] = useState("");
  const [detailError, setDetailError] = useState("");

  // Compose modal state.
  const [composeOpen, setComposeOpen] = useState(false);
  const [draft, setDraft] = useState(EMPTY_DRAFT);

  /**
   * First load.
   * Get inbox headers from backend.
   * Only runs once on mount.
   */
  useEffect(() => {
    let ignore = false;

    async function loadHeaders() {
      try {
        setLoadingHeaders(true);
        setListError("");
        setHeaders([]);
        setDetailsById({});
        setSelectedId(null);

        const data = await getJson("/api/v1/inbox", authHeaders);
        if (ignore) return;

        // Safety check. If backend sends weird data, fall back to [].
        setHeaders(Array.isArray(data) ? data : []);
      } catch {
        if (!ignore) {
          setListError("Could not load inbox messages.");
        }
      } finally {
        if (!ignore) {
          setLoadingHeaders(false);
        }
      }
    }

    loadHeaders();

    // Prevent state update if component unmounts mid-request.
    return () => {
      ignore = true;
    };
  }, [authHeaders]);

  /**
   * Build unique course list from headers.
   * For course dropdown.
   */
  const courseOptions = useMemo(() => {
    return [...new Set(headers.map((header) => header.course).filter(Boolean))];
  }, [headers]);

  // Fallback course option.
  // Useful if list empty.
  const selectableCourses =
    courseOptions.length > 0 ? courseOptions : ["General"];

  /**
   * If current course filter disappears after local delete,
   * reset filter to "all".
   */
  useEffect(() => {
    if (courseFilter !== "all" && !courseOptions.includes(courseFilter)) {
      setCourseFilter("all");
    }
  }, [courseFilter, courseOptions]);

  /**
   * Apply all filters to inbox headers:
   * - course
   * - mailbox
   * - search
   * Then sort newest first.
   */
  const filteredHeaders = useMemo(() => {
    return [...headers]
      .filter((header) => {
        const courseMatches =
          courseFilter === "all" || header.course === courseFilter;

        const mailboxMatches =
          mailboxFilter === "unread"
            ? header.mailbox === "inbox" && !header.read
            : header.mailbox === mailboxFilter;

        return courseMatches && mailboxMatches && matchesSearch(header, search);
      })
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }, [headers, courseFilter, mailboxFilter, search]);

  /**
   * Keep selected message valid.
   * If nothing selected, auto-select first item.
   * If filters remove current selection, switch to first visible item.
   */
  useEffect(() => {
    if (filteredHeaders.length === 0) {
      setSelectedId(null);
      return;
    }

    const selectionStillExists = filteredHeaders.some(
      (header) => header.id === selectedId,
    );

    if (!selectedId || !selectionStillExists) {
      setSelectedId(filteredHeaders[0].id);
    }
  }, [filteredHeaders, selectedId]);

  /**
   * Fetch one full message only when needed.
   * Triggered when selectedId changes.
   * Skips if already cached in detailsById.
   */
  useEffect(() => {
    if (!selectedId || detailsById[selectedId]) return;

    let ignore = false;

    async function loadDetail() {
      try {
        setLoadingDetail(true);
        setDetailError("");

        const detail = await getJson(
          `/api/v1/messages/${selectedId}`,
          authHeaders,
        );
        if (ignore) return;

        // Save detail in cache.
        setDetailsById((current) => ({
          ...current,
          [selectedId]: detail,
        }));

        // Local-only read update.
        // Good enough for now until backend persistence exists.
        setHeaders((current) =>
          current.map((header) =>
            header.id === selectedId ? { ...header, read: true } : header,
          ),
        );
      } catch {
        if (!ignore) {
          setDetailError("Could not load the selected message.");
        }
      } finally {
        if (!ignore) {
          setLoadingDetail(false);
        }
      }
    }

    loadDetail();

    return () => {
      ignore = true;
    };
  }, [selectedId, detailsById, authHeaders]);

  // Selected item from filtered left list.
  const selectedHeader =
    filteredHeaders.find((header) => header.id === selectedId) ?? null;

  // Full selected message from detail cache.
  const selectedMessage = selectedId ? (detailsById[selectedId] ?? null) : null;

  /**
   * Open compose modal.
   * Optional preset values for reply / reply all.
   */
  function openCompose(preset = {}) {
    setDraft({
      course:
        preset.course ??
        (courseFilter !== "all" ? courseFilter : selectableCourses[0]),
      to: preset.to ?? "",
      subject: preset.subject ?? "",
      body: preset.body ?? "",
    });
    setComposeOpen(true);
  }

  /**
   * Close compose modal.
   * Reset draft too.
   */
  function closeCompose() {
    setComposeOpen(false);
    setDraft(EMPTY_DRAFT);
  }

  /**
   * Delete message from local state only.
   * No backend delete yet.
   */
  function handleDelete() {
    if (!selectedId) return;

    // Remove header from left list.
    setHeaders((current) =>
      current.filter((header) => header.id !== selectedId),
    );

    // Remove cached detail too.
    setDetailsById((current) => {
      const next = { ...current };
      delete next[selectedId];
      return next;
    });
  }

  /**
   * Reply or reply all.
   * Opens compose modal with auto-filled values.
   */
  function handleReply(replyAll = false) {
    if (!selectedMessage) return;

    // Keep only real participant names.
    const participants = Array.isArray(selectedMessage.participants)
      ? selectedMessage.participants.filter(Boolean)
      : [];

    const sender = safeText(selectedMessage.sender, "");

    // Remove current student from recipient list.
    const others = participants.filter(
      (name) =>
        name !== `${user?.firstName ?? ""} ${user?.lastName ?? ""}`.trim(),
    );

    const replyTargets = replyAll
      ? others
      : [sender || others[0]].filter(Boolean);

    openCompose({
      course: selectedMessage.course,
      to: [...new Set(replyTargets)].join(", "),
      subject: selectedMessage.subject?.startsWith("Re:")
        ? selectedMessage.subject
        : `Re: ${safeText(selectedMessage.subject, "(No Subject)")}`,
      body: "",
    });
  }

  /**
   * Fake send.
   * Creates local "sent" message in React state.
   * No backend POST yet.
   */
  function handleSend(event) {
    event.preventDefault();

    const to = safeText(draft.to, "");
    const subject = safeText(draft.subject, "(No Subject)");
    const body = safeText(draft.body, "");

    // Need recipient and body.
    if (!to || !body) return;

    const timestamp = new Date().toISOString();
    const id = `local-${Date.now()}`;

    // Split comma-separated names.
    const recipients = to
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);

    // Smaller list version.
    const newHeader = {
      id,
      course: draft.course || "General",
      mailbox: "sent",
      sender: `${user?.firstName ?? ""} ${user?.lastName ?? ""}`.trim(),
      subject,
      timestamp,
      read: true,
    };

    // Full detail version.
    const newDetail = {
      ...newHeader,
      participants: [
        `${user?.firstName ?? ""} ${user?.lastName ?? ""}`.trim(),
        ...recipients,
      ],
      body,
    };

    // Add sent item to top of list.
    setHeaders((current) => [newHeader, ...current]);

    // Cache detail too so right side can open immediately.
    setDetailsById((current) => ({
      ...current,
      [id]: newDetail,
    }));

    // Switch user to sent mailbox after send.
    setMailboxFilter("sent");
    setSearch("");
    setSelectedId(id);
    closeCompose();
  }

  return (
    <div className="panelStack">
      <section className="panel inboxPageShell">
        {/* Top toolbar */}
        <div className="inboxToolbar">
          <div className="inboxToolbarFilters">
            {/* Course dropdown */}
            <select
              className="inboxSelect"
              value={courseFilter}
              onChange={(event) => setCourseFilter(event.target.value)}
            >
              <option value="all">All courses</option>
              {courseOptions.map((course) => (
                <option key={course} value={course}>
                  {course}
                </option>
              ))}
            </select>

            {/* Mailbox dropdown */}
            <select
              className="inboxSelect"
              value={mailboxFilter}
              onChange={(event) => setMailboxFilter(event.target.value)}
            >
              <option value="inbox">Inbox</option>
              <option value="unread">Unread</option>
              <option value="sent">Sent</option>
            </select>

            {/* Search bar */}
            <label className="inboxSearchWrap">
              <span className="inboxSearchIcon" aria-hidden>
                🔎
              </span>
              <input
                className="inboxSearchInput"
                type="search"
                placeholder="Search by sender, subject, or course"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
          </div>

          {/* Compose button */}
          <button
            type="button"
            className="inboxPrimaryBtn"
            onClick={() => openCompose()}
          >
            Compose
          </button>
        </div>

        <div className="inboxLayout">
          {/* Left column */}
          <aside className="inboxSidebar">
            <div className="inboxList">
              {loadingHeaders ? (
                <div className="inboxInfoState">Loading messages…</div>
              ) : listError ? (
                <div className="inboxErrorState">{listError}</div>
              ) : filteredHeaders.length === 0 ? (
                <div className="inboxInfoState">
                  No messages match the current filters.
                </div>
              ) : (
                filteredHeaders.map((header) => {
                  const isSelected = header.id === selectedId;
                  const safeSender = safeText(
                    header.sender,
                    "[Unknown Sender]",
                  );
                  const safeSubject = safeText(header.subject, "(No Subject)");
                  const isUnread = header.mailbox === "inbox" && !header.read;

                  return (
                    <button
                      key={header.id}
                      type="button"
                      className={`inboxThreadCard ${isSelected ? "active" : ""}`}
                      onClick={() => setSelectedId(header.id)}
                    >
                      <div className="inboxThreadTop">
                        <div className="inboxThreadSubjectRow">
                          <span className="inboxThreadSubject">
                            {safeSubject}
                          </span>

                          {/* Unread dot */}
                          {isUnread ? (
                            <span
                              className="inboxUnreadDot"
                              aria-label="Unread"
                            />
                          ) : null}
                        </div>

                        <span className="inboxThreadTime">
                          {formatShortTimestamp(header.timestamp)}
                        </span>
                      </div>

                      <div className="inboxThreadSender">{safeSender}</div>

                      <div className="inboxThreadMeta">
                        <span className="inboxCoursePill">
                          {safeText(header.course, "General")}
                        </span>
                        <span className="inboxStatusLabel">
                          {header.mailbox === "sent"
                            ? "Sent"
                            : isUnread
                              ? "Unread"
                              : "Read"}
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          {/* Right column */}
          <section className="inboxViewer">
            {!selectedHeader ? (
              <div className="inboxEmptyViewer">
                <div>
                  <div className="inboxEmptyIcon">✉️</div>
                  <h2 className="panelTitle">No message selected</h2>
                  <p className="muted">
                    Choose a message on the left or start a new one.
                  </p>
                </div>
              </div>
            ) : loadingDetail && !selectedMessage ? (
              <div className="inboxInfoState">Loading message…</div>
            ) : detailError ? (
              <div className="inboxErrorState">{detailError}</div>
            ) : selectedMessage ? (
              <>
                {/* Header for selected message */}
                <div className="inboxViewerHeader">
                  <div>
                    <span className="inboxCoursePill">
                      {safeText(selectedMessage.course, "General")}
                    </span>
                    <h2 className="panelTitle inboxViewerTitle">
                      {safeText(selectedMessage.subject, "(No Subject)")}
                    </h2>
                    <p className="muted">
                      {selectedMessage.mailbox === "sent"
                        ? "Sent message"
                        : "Inbox message"}
                    </p>
                  </div>

                  {/* Action buttons */}
                  <div className="inboxActions">
                    <button
                      type="button"
                      className="ghostBtn"
                      onClick={() => handleReply(false)}
                    >
                      Reply
                    </button>
                    <button
                      type="button"
                      className="ghostBtn"
                      onClick={() => handleReply(true)}
                    >
                      Reply all
                    </button>
                    <button
                      type="button"
                      className="ghostBtn inboxDangerBtn"
                      onClick={handleDelete}
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {/* Message metadata + body */}
                <article className="inboxDetailCard">
                  <div className="inboxDetailRow">
                    <span className="inboxDetailLabel">From</span>
                    <span>
                      {safeText(selectedMessage.sender, "[Unknown Sender]")}
                    </span>
                  </div>

                  <div className="inboxDetailRow">
                    <span className="inboxDetailLabel">Participants</span>
                    <span>
                      {Array.isArray(selectedMessage.participants) &&
                      selectedMessage.participants.length > 0
                        ? selectedMessage.participants.join(", ")
                        : "[No Participants]"}
                    </span>
                  </div>

                  <div className="inboxDetailRow">
                    <span className="inboxDetailLabel">Received</span>
                    <span>
                      {formatLongTimestamp(selectedMessage.timestamp)}
                    </span>
                  </div>

                  {/* Main message body */}
                  <div className="inboxBodyCard">
                    {safeText(selectedMessage.body, "[No Content]")}
                  </div>
                </article>
              </>
            ) : (
              <div className="inboxInfoState">
                Select a message to view its contents.
              </div>
            )}
          </section>
        </div>
      </section>

      {/* Compose modal */}
      {composeOpen ? (
        <div className="inboxComposeBackdrop" onClick={closeCompose}>
          <div
            className="panel inboxComposeCard"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="inboxComposeHeader">
              <h3 className="panelTitle">Compose message</h3>
              <button
                type="button"
                className="iconBtn"
                aria-label="Close compose modal"
                onClick={closeCompose}
              >
                ✕
              </button>
            </div>

            <form className="inboxComposeForm" onSubmit={handleSend}>
              <div className="inboxComposeTopRow">
                {/* Draft course */}
                <select
                  className="inboxSelect"
                  value={draft.course}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      course: event.target.value,
                    }))
                  }
                >
                  {selectableCourses.map((course) => (
                    <option key={course} value={course}>
                      {course}
                    </option>
                  ))}
                </select>

                {/* Draft recipients */}
                <input
                  className="inboxInput"
                  type="text"
                  placeholder="To"
                  value={draft.to}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      to: event.target.value,
                    }))
                  }
                />
              </div>

              {/* Draft subject */}
              <input
                className="inboxInput"
                type="text"
                placeholder="Subject"
                value={draft.subject}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    subject: event.target.value,
                  }))
                }
              />

              {/* Draft body */}
              <textarea
                className="inboxTextarea"
                rows="8"
                placeholder="Write your message..."
                value={draft.body}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    body: event.target.value,
                  }))
                }
              />

              <div className="inboxComposeFooter">
                <span className="panelHint">
                  Compose, reply, and delete are local-only for now.
                </span>

                <div className="inboxComposeButtons">
                  <button
                    type="button"
                    className="ghostBtn"
                    onClick={closeCompose}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="inboxPrimaryBtn">
                    Send
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
