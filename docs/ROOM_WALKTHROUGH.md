# One room, three perspectives

**Asha hosts. Ravi builds the queue. Nila joins late.** Follow one listening session from the first invite to the last track. Open any image for the full view.

[Invitations](#1-invite-two-friends) · [Queue](#2-build-the-queue) · [Sync](#3-listen-from-three-screens) · [Navigation](#4-browse-without-leaving) · [Removal](#5-remove-a-guest-or-end-the-room) · [Original session](#original-session)

> These staged views use BeatBay’s React components, fictional accounts and original sample covers. Song and album names reference real releases. Durations, positions, availability and personal libraries are illustrative. The matching timestamps illustrate shared state. They do not measure live synchronization.

## 1. Invite two friends

Asha opens **Private Room** from Home. The **Invite friends** list shows mutual followers. She chooses **Invite** beside Ravi. Once the room opens, she can invite Nila from **Friends Activity** on desktop. Hover over an online friend to reveal the action.

![Asha sees online and offline friends in the room invitation page](images/invite.png)

| Asha · host | Ravi · incoming invitation |
| --- | --- |
| ![Two pending invitations marked Sent](images/sent.png) | ![Green accept and red decline buttons next to Asha](images/ravi-accept.png) |
| **Sent** means the invitation is pending. It does not count as a listener. | The green check accepts. The red cross declines. Nila accepts her own invitation separately. |

**Try another room.** Leave the current session first. A different listener can invite an online mutual friend to host a new session.

## 2. Build the queue

Ravi chooses **Add song**, types **Ariana Grande**, presses **Enter** and selects **Add** beside *7 rings*. The new track appears under **Up next** for everyone. A duplicate triggers a warning. The × beside a **song** removes that track from the room queue.

![The queue search shows Ariana Grande tracks with cover cards, runtimes and Add buttons](images/search.png)

A playlist belongs to one listener. The queue belongs to the room. Adding a song to a playlist does not automatically queue it for everyone.

## 3. Listen from three screens

### Asha · host

Asha starts Justin Bieber’s *Sorry* and seeks to **1:18**. Compare the active player, queue count and three members with Ravi’s screen. Asha has previous, play/pause, next and seek controls, plus a remove button beside each guest.

![Asha controls playback with Ravi and Nila in the room and 12 songs queued](images/host.png)

### Ravi · guest

Ravi sees the same track, position and queue. He can contribute songs, while the host controls playback. His own library is still visible on the left.

![Ravi sees the shared player without host removal controls](images/ravi-room.png)

### Nila · late arrival

If the browser blocks autoplay, Nila selects **Tap to sync playback**. The client loads the current track and uses the host’s saved position and elapsed time to catch up. It does not restart the room for Asha and Ravi.

![Nila sees the green Tap to sync playback action below the room controls](images/nila-sync.png)

[See Nila’s screen after sync](images/nila-room.png)

## 4. Browse without leaving

Nila chooses **Home** to look through songs and albums. The right panel still shows **Chill Vibes** and its members. The bottom player shows **Personal playback locked**. Selecting a different personal track cannot replace the room’s song. Open **Private Room** to return to the queue.

![Nila browses releases while the private room and locked personal player stay visible](images/nila-browse.png)

### Compare the three libraries

Each account retains its own playlists, followed artists and song cards. These views show personal listening outside the room.

| Listener | Home with releases and albums | Personal playlist |
| --- | --- | --- |
| Asha | [Browse Asha’s Home](images/asha-home.png) | [Global Hits](images/playlist.png) |
| Ravi | [Browse Ravi’s Home](images/ravi-home.png) | [Pop Essentials](images/ravi-playlist.png) |
| Nila | [Browse Nila’s Home](images/nila-home.png) | [After Hours](images/nila-playlist.png) |

![Global Hits playlist with twelve pop and Tamil songs, artist credits, cover tiles and durations](images/playlist.png)

## 5. Remove a guest or end the room

![The host focuses the Remove user control beside Nila in the members list](images/remove.png)

- **Remove one guest.** Asha selects × beside **Nila** under **In the room**. Nila receives a removal notice and exits. The other listeners stay connected.
- **Leave as a guest.** Ravi can choose **Leave** independently. This releases his personal player.
- **End the session.** When Asha leaves as host, the room closes for everyone.

In the example below Asha has removed Nila, then skipped to *7 rings*. The member count drops from three to two. Removing a listener alone does not skip the track.

![Asha and Ravi remain in Chill Vibes with two listeners and the next track selected](images/after.png)

### Nila starts a new session

Once out of Asha’s room, Nila opens **Private Room**. She can choose a different available friend, such as Maya, to start a session of her own. The old room’s queue stays with Asha and Ravi.

![Nila returns to Invite friends with a new choice of online listeners](images/nila-new.png)

## Original session

These are unmodified captures from the two-account BeatBay session. They use the original test catalog and account labels.

| Step | What to look for |
| --- | --- |
| [Personal playback](images/session-135153.png) | Person 1’s song and the online friend on the right. |
| [Open Private Room](images/session-135216.png) | The invitation button next to Person 2. |
| [Send the invitation](images/session-135258.png) | One host, a queued song, **Sent** and the locked personal player. |
| [Search during playback](images/session-135343.png) | Two members and the expanded **Add to queue** results. |
| [Host moderation](images/session-135354.png) | **Remove user** appears over the guest’s × button. |

### Catalog references

The example queue mixes English pop with Tamil film music. Each card shows one primary artist or composer. Explore the full credits on Apple Music.

| Artist or composer | Examples in the walkthrough |
| --- | --- |
| Justin Bieber | [Sorry](https://music.apple.com/us/song/1440826320) · [Love Yourself](https://music.apple.com/us/song/1049605634) |
| Ariana Grande | [7 rings](https://music.apple.com/us/song/1544323619) · [thank u, next](https://music.apple.com/us/album/thank-u-next/1450330588) · [positions](https://music.apple.com/us/song/1553953912) |
| Anirudh Ravichander | [Why This Kolaveri Di? from 3, sung by Dhanush](https://music.apple.com/us/album/3-original-soundtrack/490980545) · [Hukum from Jailer](https://music.apple.com/us/album/jailer-original-motion-picture-soundtrack/1699735063) |
| A.R. Rahman | [New York Nagaram](https://music.apple.com/us/song/1706006714) · [Mental Manadhil](https://music.apple.com/us/album/o-kadhal-kanmani-original-motion-picture-soundtrack/980176945) · [Munbe Vaa](https://music.apple.com/us/song/1706006701) |

Artist names and titles illustrate the interface. The notifications are fictional and the examples contain no audio files.

[Back to the project guide](../README.md#private-room)
