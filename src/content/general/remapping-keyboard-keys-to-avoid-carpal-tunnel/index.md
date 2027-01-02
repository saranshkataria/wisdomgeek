---
title: 'Remapping keyboard keys to avoid finger strain'
description: 'To remap Caps Lock to Ctrl on Windows, use the Keyboard Manager in PowerToys. In zsh, Ctrl+P and Ctrl+N go through the command history without the arrow keys.'
pubDate: 'Nov 10, 2024'
updatedDate: 'Jan 01, 2027'
pubTime: '2024-11-10T21:01:36Z'
updatedTime: '2027-01-02T03:19:43Z'
heroImage: './hero.png'
author: 'Saransh Kataria'
categories: ["General"]
categoryHierarchy: ["General"]
categoryPaths: ["general"]
tags: []
---

I am terrible at optimizing my keyboard layout for anything. But of late, my little finger has started hurting a little and I have spent some time to investigate why that was happening.

I have tried some ergonomic keyboards and while they do help, I am a bit too lazy to carry an extra keyboard everywhere I go. Maybe that will change in the future as this starts becoming more concerning, but for now, I chose an easier alternative.

After some internet reading and some introspection, I came to the realization that the likely cause is how often my hands have to move away from the primary keyboard position (`asdf` / `jkl;`).

So, looking into what keystrokes cause the most of that movement, I saw that the control key was a significant one and the arrow keys were a close second. So I have chosen to turn towards keyboard remapping to solve this pain point. And the solution was pretty easy. All I did was install [Microsoft PowerToys](https://learn.microsoft.com/en-us/windows/powertoys/install) and use its [Keyboard Manager](https://learn.microsoft.com/en-us/windows/powertoys/keyboard-manager) to remap my keyboard keys. PowerToys needs to keep running in the background for the remapped keys to work.

And then I remapped the `CAPSLOCK` key to `ctrl` to avoid moving my hands whenever I have to reach out to it. I am still forming the habit but this has started to help me a bit already\!

And I was thinking of remapping the arrow keys as well, using something like the F1, F2 keys instead but then I found out that most Linux shells (`zsh` and `zsh` with `oh-my-zsh`) allow you to navigate your bash history using `ctrl+p` (`p` for “previous”) and `ctrl+n` (`n` for “next”). And since navigating my bash history is what I use my arrow keys most for, I am choosing to not remap my arrow keys yet. If that changes in the future, I will update this post.

After experimenting with these new combinations for a day, I really enjoy not having to reach for the arrow keys! If you use any other remappings or hacks to avoid finger strain, please let me know in the comments! I am just getting started on this journey and would love to hear what has worked for you.
