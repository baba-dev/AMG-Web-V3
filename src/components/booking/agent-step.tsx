import { bookingAgents, type AgentId } from "@/lib/booking";

export function AgentStep({ agent, onAgent }: { agent: AgentId; onAgent: (id: AgentId) => void }) {
  return (
    <fieldset className="bk-fieldset" aria-labelledby="bk-h-1">
      <legend className="bk-sr">Who would you like to meet?</legend>
      <div className="bk-agents" data-stagger>
        {bookingAgents.map((a) => (
          <label key={a.id} className="bk-agent" data-stagger-item>
            <input type="radio" name="bk-agent" value={a.id} checked={agent === a.id} onChange={() => onAgent(a.id)} />
            <span className="bk-agent__mono" aria-hidden="true">{a.initials}</span>
            <span className="bk-agent__body">
              <span className="bk-agent__name">{a.name}{a.isDefault && <em>Default</em>}</span>
              <span className="bk-agent__role">{a.role}</span>
              <span className="bk-agent__mail">{a.email}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
