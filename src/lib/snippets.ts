// Ready-to-paste event calls for the engines small teams use most.
export function createSnippets(endpoint: string, apiKey: string) {
  return [
    {
      label: "cURL",
      code: `curl -X POST ${endpoint} \\
  -H "Content-Type: application/json" \\
  -d '{
    "apiKey": "${apiKey}",
    "playerId": "player_42",
    "sessionId": "session_42",
    "eventName": "player_died",
    "properties": { "level": 3, "x": 80, "y": 82 }
  }'`,
    },
    {
      label: "Unity",
      code: `using System.Collections;
using System.Text;
using UnityEngine;
using UnityEngine.Networking;

public class Playtest : MonoBehaviour
{
    [System.Serializable] class Props { public int level; public float x, y; }
    [System.Serializable] class Mark
    {
        public string apiKey = "${apiKey}";
        public string playerId, sessionId, eventName;
        public Props properties;
    }

    readonly string session = System.Guid.NewGuid().ToString();

    public void Send(string eventName, int level, Vector2 position)
    {
        StartCoroutine(Post(new Mark {
            playerId = SystemInfo.deviceUniqueIdentifier,
            sessionId = session,
            eventName = eventName,
            properties = new Props { level = level, x = position.x, y = position.y }
        }));
    }

    IEnumerator Post(Mark mark)
    {
        using var request = new UnityWebRequest("${endpoint}", "POST");
        request.uploadHandler = new UploadHandlerRaw(Encoding.UTF8.GetBytes(JsonUtility.ToJson(mark)));
        request.downloadHandler = new DownloadHandlerBuffer();
        request.SetRequestHeader("Content-Type", "application/json");
        yield return request.SendWebRequest();
    }
}`,
    },
    {
      label: "Godot",
      code: `extends Node
# Add as an autoload named Playtest, then call
# Playtest.send("player_died", 3, global_position)

var session := str(Time.get_unix_time_from_system())

func send(event_name: String, level: int, position: Vector2) -> void:
    var request := HTTPRequest.new()
    add_child(request)
    request.request_completed.connect(func(_a, _b, _c, _d): request.queue_free())
    request.request(
        "${endpoint}",
        ["Content-Type: application/json"],
        HTTPClient.METHOD_POST,
        JSON.stringify({
            "apiKey": "${apiKey}",
            "playerId": OS.get_unique_id(),
            "sessionId": OS.get_unique_id() + "_" + session,
            "eventName": event_name,
            "properties": {"level": level, "x": position.x, "y": position.y},
        })
    )`,
    },
    {
      label: "JavaScript",
      code: `// Browser games must be served from the same origin as PlaytestIQ,
// or send events through their own server.
const sessionId = crypto.randomUUID();

export function track(playerId, eventName, properties = {}) {
  return fetch("${endpoint}", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      apiKey: "${apiKey}",
      playerId,
      sessionId,
      eventName,
      properties,
    }),
    keepalive: true,
  });
}

track("player_42", "player_died", { level: 3, x: 80, y: 82 });`,
    },
  ];
}
