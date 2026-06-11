import {
  S3Client,
  HeadBucketCommand,
  CreateBucketCommand,
  PutBucketPolicyCommand,
  PutObjectCommand,
  GetObjectCommand,
  CopyObjectCommand,
} from "@aws-sdk/client-s3";
import dotenv from "dotenv";

dotenv.config();

const s3Client = new S3Client({
  endpoint: process.env.S3_ENDPOINT,
  region: "us-east-1",
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY,
    secretAccessKey: process.env.S3_SECRET_KEY,
  },
});

const BUCKET_NAME = process.env.S3_BUCKET_NAME;

function publicBaseUrl() {
  return (process.env.S3_PUBLIC_URL || process.env.S3_ENDPOINT || "").replace(/\/$/, "");
}

export async function initializeBucket() {
  try {
    await s3Client.send(new HeadBucketCommand({ Bucket: BUCKET_NAME }));
  } catch (error) {
    if (error.name === "NotFound" || error.$metadata?.httpStatusCode === 404) {
      console.log(`Bucket ${BUCKET_NAME} not found. Creating...`);
      await s3Client.send(new CreateBucketCommand({ Bucket: BUCKET_NAME }));

      const policy = {
        Version: "2012-10-17",
        Statement: [
          {
            Sid: "PublicReadGetObject",
            Effect: "Allow",
            Principal: "*",
            Action: ["s3:GetObject"],
            Resource: [`arn:aws:s3:::${BUCKET_NAME}/*`],
          },
        ],
      };

      await s3Client.send(
        new PutBucketPolicyCommand({
          Bucket: BUCKET_NAME,
          Policy: JSON.stringify(policy),
        })
      );
      console.log(`Bucket ${BUCKET_NAME} created with public read policy.`);
    } else {
      throw error;
    }
  }
}

export async function uploadFile(buffer, fileName, mimeType = "image/png") {
  await s3Client.send(
    new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: fileName,
      Body: buffer,
      ContentType: mimeType,
    })
  );
  return getFileUrl(fileName);
}

export async function downloadFile(fileName) {
  const response = await s3Client.send(
    new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: fileName,
    })
  );
  return Buffer.from(await response.Body.transformToByteArray());
}

export function getFileUrl(fileName) {
  return `${publicBaseUrl()}/${BUCKET_NAME}/${fileName}`;
}

export function getFileKey(urlOrKey) {
  const bases = [process.env.S3_PUBLIC_URL, process.env.S3_ENDPOINT].filter(Boolean);
  for (const base of bases) {
    const prefix = `${base.replace(/\/$/, "")}/${BUCKET_NAME}/`;
    if (urlOrKey.startsWith(prefix)) {
      return urlOrKey.slice(prefix.length);
    }
  }
  const marker = `/${BUCKET_NAME}/`;
  const markerIndex = urlOrKey.indexOf(marker);
  if (markerIndex !== -1) {
    return urlOrKey.slice(markerIndex + marker.length);
  }
  return urlOrKey;
}

export async function copyFile(sourceKey, destKey) {
  await s3Client.send(
    new CopyObjectCommand({
      Bucket: BUCKET_NAME,
      CopySource: `${BUCKET_NAME}/${encodeURIComponent(sourceKey).replace(/%2F/g, "/")}`,
      Key: destKey,
    })
  );
  return getFileUrl(destKey);
}
