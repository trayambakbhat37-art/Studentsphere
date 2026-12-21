-- Run this AFTER 20261222_fix_review_issues.sql. Safe to run more than once.
-- Lets students share notes as documents, images, audio or video (up to 50 MB).

update storage.buckets
set file_size_limit = 52428800,
    allowed_mime_types = array[
      -- documents and notes
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/plain',
      'text/markdown',
      'text/csv',
      -- images
      'image/png',
      'image/jpeg',
      'image/webp',
      'image/gif',
      'image/avif',
      -- audio
      'audio/mpeg',
      'audio/mp4',
      'audio/wav',
      'audio/ogg',
      -- video
      'video/mp4',
      'video/webm',
      'video/quicktime'
    ]
where id = 'study-resources';
