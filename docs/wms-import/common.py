# Shared helpers for the SPC-BMS WMS import.
L, A, W, Q = "PUM Brusmuny (Lead)", "PISETH Panhavorn", "THA WInner", "PHOUNG Sovannara"
USER_ID = {L: 6, A: 5, W: 8, Q: 9}
SHORT = {L: "Brusmuny", A: "Panhavorn", W: "Winner", Q: "Sovannara"}
TAGS = {"API", "Web", "Test", "DevOps", "Contract", "Decision", "Prototype", "Client"}
TYPES = {"Feature", "Improvement", "Bug", "Task"}
PRIORITIES = {"Highest", "High", "Normal", "Low", "Lowest"}

TASKS = []


def T(key, activity, week, title, tag, typ, priority, owner, hours, depends,
      goal, where, flow=(), rules=(), done=(), tests=(), notin=(), review=False):
    """One WMS task. review=True: API work written by a frontend developer,
    reviewed by Panhavorn or Brusmuny before merge."""
    TASKS.append(dict(key=key, activity=activity, week=week, title=title, tag=tag, type=typ,
                      priority=priority, owner=owner, hours=hours, depends=list(depends),
                      goal=goal, where=dict(where), flow=list(flow), rules=list(rules),
                      done=list(done), tests=list(tests), notin=list(notin), review=review))
