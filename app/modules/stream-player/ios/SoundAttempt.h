#import <Foundation/Foundation.h>

NS_ASSUME_NONNULL_BEGIN

/// Runs something of iOS that throws in the way of Objective-C, which Swift can't catch: the app would be closed.
/// Gives what went wrong, or nothing.
FOUNDATION_EXPORT NSString *_Nullable SoundAttempt(void (NS_NOESCAPE ^work)(void));

NS_ASSUME_NONNULL_END
