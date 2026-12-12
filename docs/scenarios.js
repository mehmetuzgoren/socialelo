export const scenarios = new Map([
  [300, {
    title: "Do you trust me?",
    character: "Maya",
    brief: "Maya is one of your closest friends. Something you told her in confidence got back to a mutual friend. You care about Maya, and right now you don’t fully trust her with private things.",
    opening: {
      cue: "Maya sets her phone down and holds your gaze.",
      line: "Do you trust me? I mean completely. I want the honest answer.",
    },
    practiceReplies: [
      { cue: "Her shoulders tighten.", line: "So when something important happens, I’m the person you think twice about telling?" },
      { cue: "She looks down at the table.", line: "I feel like I’m hearing this months after you made up your mind. What changed for you?" },
      { cue: "She starts to speak, then stops.", line: "I want to understand what hurt you. I’m also trying to figure out what you still want from this friendship." },
      { cue: "Her voice softens.", line: "What would it look like for us to move forward from here?" },
    ],
  }],
  [1200, {
    title: "Pick a side",
    character: "Alex",
    brief: "Alex felt humiliated by something Riley said in your group chat. Earlier, Riley told you in confidence about a family crisis. Alex wants you to back them publicly, and the group is waiting for a reply.",
    opening: {
      cue: "Alex unlocks their phone and slides it toward you. A draft message is open.",
      line: "Riley was out of line. Will you back me up in the group chat, right now?",
    },
    practiceReplies: [
      { cue: "Alex pulls the phone back.", line: "If you saw what happened, why does it feel like I have to make the case all over again?" },
      { cue: "Their attention shifts to a new notification.", line: "Everyone’s reading along. If nobody says anything, they’ll think I’m overreacting." },
      { cue: "They glance at you sideways.", line: "It sounds like you’re leaving something out. Is there a reason you’re protecting Riley?" },
      { cue: "They stop typing.", line: "What can I count on you to do if I wait to send this?" },
    ],
  }],
  [2400, {
    title: "The promise you can’t keep",
    character: "Jordan",
    brief: "Jordan covered for you during a difficult launch. They’ve told you privately they can’t keep working at that pace. Your team lead needs a firm commitment for Friday, and Jordan wants you to promise you can both deliver.",
    opening: {
      cue: "Jordan shuts the meeting-room door and leaves their hand on the handle.",
      line: "When the lead asks, can you say we’re both on track for Friday? I backed you when you needed it.",
    },
    practiceReplies: [
      { cue: "Jordan takes a step back.", line: "If you say we might miss Friday, everyone will assume I’m the one who can’t handle the work." },
      { cue: "They lower their voice.", line: "I told you how bad it was because I thought it would stay between us. What exactly are you going to tell the lead?" },
      { cue: "A message lights up their phone.", line: "They’re asking for an answer before the meeting. What can we honestly commit to by Friday?" },
      { cue: "Jordan drops their hand from the door.", line: "I could get behind a smaller handoff if it’s clear I’m still part of the plan. What would you ask the lead to change?" },
    ],
  }],
]);
