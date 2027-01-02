---
title: 'Delete git branches that do not exist on remote'
description: 'To delete local git branches not on the remote, pull main, run git fetch -p, then git branch -d on every merged branch that git branch -vv marks as gone.'
pubDate: 'Dec 23, 2023'
updatedDate: 'Jan 01, 2027'
pubTime: '2023-12-23T23:08:18Z'
updatedTime: '2027-01-02T02:26:53Z'
heroImage: './hero.png'
author: 'Saransh Kataria'
categories: ["Development"]
categoryHierarchy: ["Development"]
categoryPaths: ["development"]
tags: [{ name: "git", slug: "git" }]
---

After working on a project for a while, there will come a time when we will end up with a lot of local branches that have been merged on remote but still exist on our local machine. To delete git branches that do not exist on remote, we can perform the following steps:

1. Switch to the main branch of the project (master/main) and run `git pull`
2. Run the command:

```bash
git fetch -p && git branch -vv | awk '/: gone]/{print $1}' | xargs git branch -d
```

**Note:** You need to be on the main/master branch, and it needs to be up to date, because `git branch -d` compares against the head. It only deletes branches that have been merged into the branch you are on.

If a branch has been squash-merged, git cannot tell that it has been merged and refuses to delete it. Once you are sure that its changes are on the main branch, you can delete it using `git branch -D <branch name>`.

## Breaking down the command

`git fetch -p`: fetches all the branches and commits from the remote repository. It updates the local repository, and the -p flag tells git to remove remote-tracking references (i.e., origin/branch-name) that no longer exist on the remote repository.

`&&`: is a logical operator that executes the second command only if the first one succeeds.

`git branch -vv`: lists all local and upstream branches in very verbose mode. It displays detailed information about each branch and also specifies “\[gone\]” next to a branch if the local branch’s upstream branch does not exist.

`|awk '/: gone]/{print $1}'`: pipes the verbose output to awk which is used to process text. awk matches lines containing `: gone]`. In awk, a line is delimited by a whitespace by default and $1 refers to the first field in that line. So `{print $1}` prints the first field of the matching lines which is the branch names in this case.

`|xargs git branch -d`: pipes the output of the first field that we got from the previous part of the command (branch names) to xargs. xargs is used to build and execute commands from input. So it runs git branch -d once, with all the branch names that it gets.

And thus we delete all the git branches that do not exist on remote at once. Let us know in the comments if you have any questions.
