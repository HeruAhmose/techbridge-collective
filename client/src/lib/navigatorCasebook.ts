/** Public, fictional training summaries aligned to SPAN §5.4. Never a resident record. */
export const NAVIGATOR_CASEBOOK = [
  {
    name: "Maria",
    domain: "Education",
    time: "18 min",
    issue: "School portal lockout: three unsuccessful attempts.",
    situation:
      "A parent has repeatedly failed to sign in to the school portal and is close to giving up. The objective is independent access to the child’s school information.",
    fullStory:
      "Listen first, assess the lockout, and guide the official password reset on Maria’s phone. She enters the new password privately, bookmarks the portal, and keeps a non-secret recovery checklist, never a password.",
    verification:
      "Ask Maria to demonstrate that she can sign in again on her own. Log only the category, example duration and resolved task.",
    followUp:
      "No follow-up in this example; remind her when the next help desk is available.",
    outcome: "Resolved",
    emoji: "📚",
  },
  {
    name: "James",
    domain: "Workforce",
    time: "35 min",
    issue: "VA job application: two timeouts and lost progress.",
    situation:
      "A veteran’s application has timed out twice. He is uncertain how to save drafts and is considering abandoning it.",
    fullStory:
      "Guide James through account setup, saving a draft and locating the DD-214 upload step. James signs in and uploads his own sensitive files; the Navigator keeps no copies. Give him a non-secret task checklist.",
    verification:
      "James demonstrates draft saving. Log the completed steps, not his personal documents or an application submitted before confirmation.",
    followUp:
      "Partial progress; identify NCWorks as the next independent resource.",
    outcome: "Partial — NCWorks referral",
    emoji: "💼",
  },
  {
    name: "Dorothy",
    domain: "Health",
    time: "40 min",
    issue: "First telehealth visit after the practice changed to a portal.",
    situation:
      "A resident living alone has a phone but has not used a health portal and is unsure how to recover her device account.",
    fullStory:
      "Explain official account recovery and help her locate the health portal app. Dorothy controls her account, enters private information herself, chooses and schedules her appointment, and saves a way to return to the portal.",
    verification:
      "Ask Dorothy to demonstrate how she will return to the app for the appointment, without accessing medical records. Count the completed digital-access task, not a health outcome.",
    followUp:
      "Confirm her confidence navigating the portal and provide the next help desk time.",
    outcome: "Resolved",
    emoji: "🏥",
  },
  {
    name: "Carlos",
    domain: "Housing",
    time: "22 min",
    issue: "Residency documents must be uploaded by the next day.",
    situation:
      "A recently relocated resident has the documents for a housing application but does not know how to scan or upload them from a phone.",
    fullStory:
      "Demonstrate the phone-scanning steps and how to check the file is readable. Carlos controls the device, uploads his own documents, and saves his own confirmation on his device.",
    verification:
      "Verify the submission confirmation with Carlos. The outcome of the housing application is not yet known; no document or screenshot is retained by TechBridge.",
    followUp:
      "No follow-up in this teaching example; the digital submission task is resolved.",
    outcome: "Resolved",
    emoji: "🏠",
  },
  {
    name: "Keisha",
    domain: "Education",
    time: "45 min",
    issue: "FAFSA parent income verification and contributor account setup.",
    situation:
      "A first-generation student and her parent are stuck on the parent section because the parent lacks a contributor account.",
    fullStory:
      "Explain the contributor account process, coach the parent through the form, and explain the timeline. The parent creates and signs into their own account and enters private information; the Navigator does not enter data.",
    verification:
      "The session’s guided-account and form-walkthrough objectives are resolved; final FAFSA submission has not yet been verified.",
    followUp:
      "Check in during the next session to confirm progress and whether submission is complete.",
    outcome: "Resolved — session task",
    emoji: "🎓",
  },
];
