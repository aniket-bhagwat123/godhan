import { CommonImages } from '../../utils/static';

const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen bg-gray-100 px-4 py-10">
      <div className="max-w-5xl mx-auto bg-white rounded-xl shadow-md p-8 md:p-12">
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <img src={CommonImages.images.LOGO_IMAGE} alt="logo" className="h-24 w-24 mb-3" />
          <h2 className="text-xl font-semibold text-gray-800">Godhan Mall</h2>
        </div>

        {/* Title */}
        <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">Privacy Policy</h1>

        {/* Content */}
        <div className="space-y-6 text-gray-700 leading-relaxed text-sm md:text-base">
          <section>
            <h3 className="font-semibold text-lg text-gray-900 mb-2">Introduction</h3>
            <p>
              We are committed to safeguarding the privacy of our Application users. This Privacy Policy sets out how we
              will treat your personal information.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-lg text-gray-900 mb-2">Data Collection</h3>
            <p>We may collect, store, and use the following kinds of personal data:</p>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              <li>Information about your device and about your visits to and use of this Application.</li>
              <li>Information that you provide to us for the purpose of registering warranties.</li>
              <li>Any other information that you choose to send to us.</li>
            </ul>
          </section>

          <section>
            <h3 className="font-semibold text-lg text-gray-900 mb-2">Using Your Personal Data</h3>
            <p>
              Personal data submitted on this Application will be used for the purposes specified in this Privacy Policy
              or in relevant parts of the Application.
            </p>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              <li>Administer and manage warranties.</li>
              <li>Send email notifications related to the Application.</li>
              <li>Handle inquiries and complaints made by or about you relating to the Application.</li>
            </ul>
          </section>

          <section>
            <h3 className="font-semibold text-lg text-gray-900 mb-2">Data Protection</h3>
            <p>
              We will take reasonable technical and organisational precautions to prevent the loss, misuse, or
              alteration of your personal information.
            </p>
            <p className="mt-2">
              All personal data submitted through this Application will be processed in accordance with relevant data
              protection regulations, including but not limited to the General Data Protection Regulation (GDPR).
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-lg text-gray-900 mb-2">Data Retention</h3>
            <p>
              We will retain your personal data only for as long as necessary to fulfil the purposes for which it was
              collected or to comply with legal, regulatory, or internal policy requirements.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-lg text-gray-900 mb-2">Your Rights</h3>
            <ul className="list-disc pl-6 space-y-1">
              <li>Access the personal data we hold about you.</li>
              <li>Request correction of inaccurate personal data.</li>
              <li>Request deletion of your personal data.</li>
              <li>Object to the processing of your personal data.</li>
              <li>Request data portability.</li>
            </ul>
            <p className="mt-2">
              To exercise any of these rights, please contact us using the provided contact details.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-lg text-gray-900 mb-2">Third Parties</h3>
            <p>
              We will not sell, distribute, or lease your personal information to third parties unless we have your
              permission or are required by law to do so.
            </p>
            <p className="mt-2">
              However, we may disclose your personal data to any member of our group of companies as reasonably
              necessary for the purposes set out in this policy.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-lg text-gray-900 mb-2">Cross-border Data Transfers</h3>
            <p>
              Personal data that you submit for publication through the Application may be available worldwide via the
              internet. We cannot prevent the use or misuse of such information by others.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-lg text-gray-900 mb-2">Updates to This Policy</h3>
            <p>
              We may update this privacy policy from time to time. Any changes will be posted on this page, and you are
              advised to review it regularly.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-lg text-gray-900 mb-2">Contact</h3>
            <p>
              If you have any questions about this privacy policy or our treatment of your personal data, please contact
              us using the provided contact details.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
