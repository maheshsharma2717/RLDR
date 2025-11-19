import crypto from "crypto";
import { AttributeValue, DynamoDBClient, PutItemCommand, QueryCommand, ScanCommand, UpdateItemCommand } from "@aws-sdk/client-dynamodb";
import { marshall, unmarshall } from "@aws-sdk/util-dynamodb";
import { DynamoDBDocumentClient, QueryCommandInput, ScanCommandInput } from "@aws-sdk/lib-dynamodb";
const ddbClient = new DynamoDBClient({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});
const client = DynamoDBDocumentClient.from(ddbClient);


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


export async function getAllLeadsScan( 
   from: string,
   to: string,
  campaign?: string,
  pageSize: number = 50,) {
  const filterExpressions = [];
  const expressionValues :Record<string, AttributeValue>= {};

  // Date filters (assuming you stored date as a string: "2025-01-15")
  if (from) {
    filterExpressions.push("created_at_iso >= :from");
    expressionValues[":from"] = { S: from };
  }

  if (to) {
    filterExpressions.push("created_at_iso <= :to");
    expressionValues[":to"] = { S: to };
  }

  // Campaign filter
  if (campaign && campaign.trim() !== "") {
    filterExpressions.push("campaign = :campaign");
    expressionValues[":campaign"] = { S: campaign };
  }

  const commandParams:  ScanCommandInput = {
    TableName: "Leads",
    Limit: pageSize,
  };

  if (filterExpressions.length > 0) {
    commandParams.FilterExpression = filterExpressions.join(" AND ");
    commandParams.ExpressionAttributeValues = expressionValues;
  }

  const command = new ScanCommand(commandParams);

  try {
    const response = await client.send(command);

    return {
      items: response.Items,
      lastEvaluatedKey: response.LastEvaluatedKey,
    };
  } catch (err) {
    console.error("Error scanning leads:", err);
    throw err;
  }
}


export async function getLeads(
  from: string,
  to: string,
  campaign?: string,
  pageSize: number = 50,
  lastEvaluatedKey?: Record<string, AttributeValue>
) {
 const gsiPkFrom = `date#${from.replace(/-/g, "")}`;
  const gsiPkTo = `date#${to.replace(/-/g, "")}`;

  const params: QueryCommandInput = {
    TableName: "Leads",
    IndexName: "gsi1",
    KeyConditionExpression: "gsi1_pk BETWEEN :from AND :to",
    ExpressionAttributeValues: {
      ":from": { S: gsiPkFrom },
      ":to": { S: gsiPkTo },
    },
    Limit: pageSize,
    ScanIndexForward: false,
  };

  // Filter by campaign (your field is named "campaign")
  if (campaign && campaign.trim() !== "") {
    params.FilterExpression = "#campaign = :campaign";
    params.ExpressionAttributeNames = {
      "#campaign": "campaign",
    };
    params.ExpressionAttributeValues![":campaign"] = { S: campaign };
  }

  // Pagination
  if (lastEvaluatedKey) {
    params.ExclusiveStartKey = lastEvaluatedKey;
  }

  const response = await client.send(new QueryCommand(params));

  return {
    items: response.Items,
    lastEvaluatedKey: response.LastEvaluatedKey,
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
export async function updateLead(lead_id: string, updates: Record<string, unknown>) {
const UpdateExpressionParts: string[] = [];
const ExpressionAttributeNames: Record<string, string> = {};
const ExpressionAttributeValues: Record<string, unknown> = {};
  Object.entries(updates).forEach(([key, value], index) => {
    const name = `#f${index}`;
    const val = `:v${index}`;
    UpdateExpressionParts.push(`${name} = ${val}`);
    ExpressionAttributeNames[name] = key;
    ExpressionAttributeValues[val] = value;
  });

  const params = {
    TableName: process.env.LEADS_TABLE!,
    Key: marshall({ lead_id }),
    UpdateExpression: `SET ${UpdateExpressionParts.join(", ")}`,
    ExpressionAttributeNames,
    ExpressionAttributeValues: marshall(ExpressionAttributeValues),
  };

  await client.send(new UpdateItemCommand(params));
}
