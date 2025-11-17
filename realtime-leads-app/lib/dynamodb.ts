import crypto from "crypto";
import { AttributeValue, DynamoDBClient, PutItemCommand, QueryCommand, ScanCommand, UpdateItemCommand } from "@aws-sdk/client-dynamodb";
import { marshall, unmarshall } from "@aws-sdk/util-dynamodb";
import { QueryCommandInput } from "@aws-sdk/lib-dynamodb";
const client = new DynamoDBClient({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

export async function getUserByUsername(username: string) {
  const params = {
    TableName: process.env.USERS_TABLE!,
    IndexName: "UsernameIndex", // Make sure this GSI exists on username attribute
    KeyConditionExpression: "username = :username",
    ExpressionAttributeValues: marshall({
      ":username": username,
    }),
  };

  const command = new QueryCommand(params);
  const response = await client.send(command);

  const items = response.Items;
  if (!items || items.length === 0) return null;

  // Expect usernames to be unique so return the first item
  return unmarshall(items[0]);
}

export function hashPII(data: string): string {
  const salt = process.env.PII_SALT || "your-secret-salt"; // store securely in env vars
  return crypto.createHash("sha256").update(data + salt).digest("hex");
}

export async function putLead(lead: Record<string, unknown>) {
  const params = {
    TableName: process.env.LEADS_TABLE!,
    Item: marshall(lead),
  };
  await client.send(new PutItemCommand(params));
}

export async function getAllUsers() {
  const params = {
    TableName: process.env.USERS_TABLE!,
    // Add filter or limit as necessary
  };

  const command = new ScanCommand(params);
  const response = await client.send(command);

  if (!response.Items) return [];

  // Map items to plain JavaScript objects
  return response.Items.map((item) => unmarshall(item));
}
export async function putUser(user: Record<string, unknown>) {
  const params = {
    TableName: process.env.USERS_TABLE!,
    Item: marshall(user),
  };
  await client.send(new PutItemCommand(params));
}

export async function getLeads(
  from: string, // ISO date string, e.g., "2025-11-14"
  to: string,   // unused in single-day query, can be used for multiple queries
  campaign: string,
  pageSize: number,
  lastEvaluatedKey?: Record<string, AttributeValue>
) {
  // Construct the partition key for GSI based on from date
  const partitionKey = `date#${from.slice(0, 10).replace(/-/g, "")}`;

  // Build ExpressionAttributeValues
  const expressionValues: Record<string, unknown> = {
    ":gsi1_pk": partitionKey,
    ":campaign": campaign,
  };

  const params = {
    TableName: process.env.LEADS_TABLE!,
    IndexName: "gsi1",
    KeyConditionExpression: "gsi1_pk = :gsi1_pk",
    FilterExpression: "campaign = :campaign",
    ExpressionAttributeValues: marshall(expressionValues),
    Limit: pageSize,
    ExclusiveStartKey: lastEvaluatedKey ? marshall(lastEvaluatedKey) : undefined,
  };

  const command = new QueryCommand(params);
  const response = await client.send(command);

  const items = response.Items?.map((item) => unmarshall(item)) ?? [];
  return {
    items,
    lastEvaluatedKey: response.LastEvaluatedKey ? unmarshall(response.LastEvaluatedKey) : undefined,
  };
}


export async function appendLeadEvent(
  lead_id: string,
  event_type: string,
  event_payload: Record<string, unknown>
) {
  const occurred_at_iso = new Date().toISOString();
  const gsi2_pk = `date#${occurred_at_iso.slice(0, 10).replace(/-/g, "")}`;
  const gsi2_sk = `${event_type}#${occurred_at_iso}#${lead_id}`;

  const params = {
    TableName: process.env.LEAD_EVENTS_TABLE!,
    Item: marshall({
      lead_id,
      occurred_at_iso,
      event_type,
      event_payload,
      gsi2_pk,
      gsi2_sk,
    }),
  };

  try {
    await client.send(new PutItemCommand(params));
  } catch (error) {
    console.error("Error appending lead event:", error);
    throw error;
  }
}

// Fetch a lead snapshot record by LB's lead id
export async function getLeadByLbLeadId(lb_lead_id: string) {
  const params = {
    TableName: process.env.LEADS_TABLE!,
    IndexName: "LbLeadIdIndex",   // GSI on lb_lead_id attribute (create this)
    KeyConditionExpression: "lb_lead_id = :lb_lead_id",
    ExpressionAttributeValues: marshall({
      ":lb_lead_id": lb_lead_id,
    }),
  };

  const command = new QueryCommand(params);
  const response = await client.send(command);

  if (!response.Items || response.Items.length === 0) return null;
  return unmarshall(response.Items[0]);
}

// Update current_disposition and timestamp fields on lead snapshot
export async function updateLeadSnapshotDisposition(
  lead_id: string,
  disposition: string
) {
  const params = {
    TableName: process.env.LEADS_TABLE!,
    Key: marshall({ lead_id }),
    UpdateExpression:
      "SET current_disposition = :disposition, current_disposition_at_iso = :now",
    ExpressionAttributeValues: marshall({
      ":disposition": disposition,
      ":now": new Date().toISOString(),
    }),
  };

  const command = new UpdateItemCommand(params);
  await client.send(command);
}
