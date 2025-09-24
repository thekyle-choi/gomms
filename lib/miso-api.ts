export interface MisoChatRequest {
  query: string
  inputs: Record<string, any>
  mode: "streaming" | "blocking"
  user: string
  conversation_id?: string
  files?: Array<{
    type: string
    transfer_method: "remote_url" | "local_file"
    url?: string
    upload_file_id?: string
  }>
  auto_gen_name?: boolean
}

export interface MisoApiRequest {
  inputs: Record<string, any>
  mode: "streaming" | "blocking"
  user: string
  files?: Array<{
    type: string
    transfer_method: "remote_url" | "local_file"
    url?: string
    upload_file_id?: string
  }>
}

export interface MisoApiResponse {
  id: string
  workflow_id: string
  status: "running" | "succeeded" | "failed" | "stopped"
  inputs: any
  outputs: any
  error?: string
  total_steps: number
  total_tokens: number
  created_at: string
  finished_at?: string
  elapsed_time?: number
}

export class MisoApiClient {
  private endpoint: string
  private apiKey: string

  constructor() {
    // Normalize base endpoint (remove trailing slashes)
    this.endpoint = (process.env.MISO_ENDPOINT || "").replace(/\/+$/, "")
    this.apiKey = process.env.MISO_API_KEY || ""

    if (!this.endpoint || !this.apiKey) {
      console.log("[v0] MISO API credentials not configured")
    }
  }

  async chat(request: MisoChatRequest): Promise<Response> {
    console.log("[v0] MISO Chat API request:", { query: request.query, mode: request.mode })

    if (!this.endpoint || !this.apiKey) {
      throw new Error("MISO API credentials not configured")
    }

    const response = await fetch(`${this.endpoint}/chat`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    })

    if (!response.ok) {
      const error = await response.text()
      console.log("[v0] MISO Chat API error:", error)
      throw new Error(`MISO Chat API error: ${response.status} ${error}`)
    }

    return response
  }

  async runWorkflow(request: MisoApiRequest): Promise<Response> {
    console.log("[v0] MISO API request:", { inputs: request.inputs, mode: request.mode })

    if (!this.endpoint || !this.apiKey) {
      throw new Error("MISO API credentials not configured")
    }

    const response = await fetch(`${this.endpoint}/workflows/run`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    })

    if (!response.ok) {
      const error = await response.text()
      console.log("[v0] MISO API error:", error)
      throw new Error(`MISO API error: ${response.status} ${error}`)
    }

    return response
  }

  async getWorkflowDetails(workflowId: string): Promise<MisoApiResponse> {
    const response = await fetch(`${this.endpoint}/workflows/run/${workflowId}`, {
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
    })

    if (!response.ok) {
      throw new Error(`Failed to get workflow details: ${response.status}`)
    }

    return response.json()
  }

  async stopTask(taskId: string, user: string): Promise<void> {
    await fetch(`${this.endpoint}/workflows/tasks/${taskId}/stop`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ user }),
    })
  }
}
