import { S3Client, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

// S3 client — uses EC2 IAM role credentials automatically, or env vars for local dev
export const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'ap-south-1',
});

export const S3_BUCKET = process.env.AWS_S3_BUCKET;

// Generate a presigned URL for reading private objects (expires in 1 hour)
export const getPresignedUrl = async (key) => {
  const command = new GetObjectCommand({
    Bucket: S3_BUCKET,
    Key: key,
  });
  return getSignedUrl(s3Client, command, { expiresIn: 3600 });
};

// Delete an object from S3
export const deleteS3Object = async (key) => {
  const command = new DeleteObjectCommand({
    Bucket: S3_BUCKET,
    Key: key,
  });
  return s3Client.send(command);
};
